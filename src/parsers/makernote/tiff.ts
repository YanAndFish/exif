export type ByteOrder = 'little' | 'big'

export interface IfdTag {
  id: number
  type: number
  count: number
  value: unknown
}

export interface ParsedIfd {
  tags: Record<number, IfdTag>
}

const TYPE_SIZES: Record<number, number> = {
  1: 1, // BYTE
  2: 1, // ASCII
  3: 2, // SHORT
  4: 4, // LONG
  5: 8, // RATIONAL
  7: 1, // UNDEFINED
  9: 4, // SLONG
  10: 8, // SRATIONAL
}

function le(byteOrder: ByteOrder): boolean {
  return byteOrder === 'little'
}

function readUint16(dv: DataView, offset: number, byteOrder: ByteOrder): number {
  return dv.getUint16(offset, le(byteOrder))
}

function readUint32(dv: DataView, offset: number, byteOrder: ByteOrder): number {
  return dv.getUint32(offset, le(byteOrder))
}

function readInt32(dv: DataView, offset: number, byteOrder: ByteOrder): number {
  return dv.getInt32(offset, le(byteOrder))
}

function ascii(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) {
    if (b === 0)
      break
    s += String.fromCharCode(b)
  }
  return s
}

function readValue(
  dv: DataView,
  valueOffsetFieldOffset: number,
  type: number,
  count: number,
  byteOrder: ByteOrder,
  offsetBase: number,
): unknown {
  const unitSize = TYPE_SIZES[type]
  if (!unitSize)
    return undefined

  const totalSize = unitSize * count
  const valueFitsInOffset = totalSize <= 4
  const valueOffset = valueFitsInOffset
    ? valueOffsetFieldOffset
    : (offsetBase + readUint32(dv, valueOffsetFieldOffset, byteOrder))

  const within = (off: number, size: number) => off >= 0 && size >= 0 && (off + size) <= dv.byteLength
  if (!within(valueOffset, totalSize))
    return undefined

  // ASCII
  if (type === 2) {
    const bytes = new Uint8Array(dv.buffer, dv.byteOffset + valueOffset, totalSize)
    return ascii(bytes)
  }

  const readOne = (off: number): unknown => {
    switch (type) {
      case 1: // BYTE
      case 7: // UNDEFINED
        return dv.getUint8(off)
      case 3: // SHORT
        return readUint16(dv, off, byteOrder)
      case 4: // LONG
        return readUint32(dv, off, byteOrder)
      case 5: { // RATIONAL
        const num = readUint32(dv, off, byteOrder)
        const den = readUint32(dv, off + 4, byteOrder)
        return [num, den] as const
      }
      case 9: // SLONG
        return readInt32(dv, off, byteOrder)
      case 10: { // SRATIONAL
        const num = readInt32(dv, off, byteOrder)
        const den = readInt32(dv, off + 4, byteOrder)
        return [num, den] as const
      }
      default:
        return undefined
    }
  }

  if (count === 1)
    return readOne(valueOffset)

  const out: unknown[] = []
  for (let i = 0; i < count; i++)
    out.push(readOne(valueOffset + (i * unitSize)))
  return out
}

export function parseIfd(
  dv: DataView,
  ifdOffset: number,
  byteOrder: ByteOrder,
  offsetBase = 0,
): ParsedIfd {
  const tags: Record<number, IfdTag> = {}
  if (ifdOffset < 0 || ifdOffset + 2 > dv.byteLength)
    return { tags }

  const entries = readUint16(dv, ifdOffset, byteOrder)
  const entrySize = 12
  const entriesStart = ifdOffset + 2

  for (let i = 0; i < entries; i++) {
    const entryOffset = entriesStart + (i * entrySize)
    if (entryOffset + entrySize > dv.byteLength)
      break

    const id = readUint16(dv, entryOffset, byteOrder)
    const type = readUint16(dv, entryOffset + 2, byteOrder)
    const count = readUint32(dv, entryOffset + 4, byteOrder)
    const value = readValue(dv, entryOffset + 8, type, count, byteOrder, offsetBase)

    tags[id] = { id, type, count, value }
  }

  return { tags }
}

export function toHexTagId(id: number): string {
  return `0x${id.toString(16).padStart(4, '0')}`
}

export function bytesToDataView(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
}

export function findEmbeddedTiffHeader(
  bytes: Uint8Array,
  scanLimit = 64,
): { base: number, byteOrder: ByteOrder, ifdOffset: number } | undefined {
  const dv = bytesToDataView(bytes)
  const maxScan = Math.min(bytes.length - 8, scanLimit)
  for (let i = 0; i <= maxScan; i++) {
    // "II*\0"
    if (bytes[i] === 0x49 && bytes[i + 1] === 0x49 && bytes[i + 2] === 0x2A && bytes[i + 3] === 0x00) {
      const rel = dv.getUint32(i + 4, true)
      const ifdOffset = i + rel
      return { base: i, byteOrder: 'little', ifdOffset }
    }
    // "MM\0*"
    if (bytes[i] === 0x4D && bytes[i + 1] === 0x4D && bytes[i + 2] === 0x00 && bytes[i + 3] === 0x2A) {
      const rel = dv.getUint32(i + 4, false)
      const ifdOffset = i + rel
      return { base: i, byteOrder: 'big', ifdOffset }
    }
  }
  return undefined
}

export function findLikelyIfdOffset(bytes: Uint8Array, byteOrder: ByteOrder): number | undefined {
  const dv = bytesToDataView(bytes)
  const littleEndian = byteOrder === 'little'
  const candidates = [0, 8, 10, 12, 16, 20, 24, 32]
  for (const off of candidates) {
    if (off + 2 > bytes.length)
      continue
    const entries = dv.getUint16(off, littleEndian)
    if (entries <= 0 || entries > 512)
      continue
    const size = 2 + (entries * 12)
    if (off + size > bytes.length)
      continue
    return off
  }
  return undefined
}

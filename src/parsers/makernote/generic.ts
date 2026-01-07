import type { ByteOrder } from './tiff'
import { bytesToDataView, findEmbeddedTiffHeader, findLikelyIfdOffset, parseIfd, toHexTagId } from './tiff'

export function parseGenericMakerNote(rawMakerNote: unknown): Record<string, unknown> | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 8)
    return undefined

  const dv = bytesToDataView(bytes)
  const embedded = findEmbeddedTiffHeader(bytes)

  let byteOrder: ByteOrder = 'little'
  let offsetBase = 0
  let ifdOffset: number | undefined

  if (embedded) {
    byteOrder = embedded.byteOrder
    offsetBase = embedded.base
    ifdOffset = embedded.ifdOffset
  }
  else {
    const little = findLikelyIfdOffset(bytes, 'little')
    if (little !== undefined) {
      byteOrder = 'little'
      ifdOffset = little
    }
    else {
      const big = findLikelyIfdOffset(bytes, 'big')
      if (big !== undefined) {
        byteOrder = 'big'
        ifdOffset = big
      }
    }
  }

  if (ifdOffset === undefined)
    return undefined

  const { tags } = parseIfd(dv, ifdOffset, byteOrder, offsetBase)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  return makerNoteTags
}

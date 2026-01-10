import type { Locale } from '../../i18n'
import type { LeicaVendorData } from '../../types'
import type { ByteOrder } from './tiff'
import { translate } from '../../i18n'
import { bytesToDataView, findEmbeddedTiffHeader, findLikelyIfdOffset, parseIfd, toHexTagId } from './tiff'

// Leica Film Mode (for Leica cameras with Film Mode selection)
const FILM_MODE: Record<number, string> = {
  0: 'Standard',
  1: 'Vivid',
  2: 'Natural',
  3: 'Monochrome',
  4: 'Monochrome HC',
  5: 'B&W Natural',
  6: 'B&W High Contrast',
  7: 'Leica Vivid',
  8: 'Sepia',
  9: 'Blue',
  10: 'STD',
  11: 'VIV',
  12: 'NAT',
  13: 'BW',
  14: 'BWN',
  15: 'SEP',
}

// Leica White Balance
const WHITE_BALANCE: Record<number, string> = {
  0: 'Auto',
  1: 'Daylight',
  2: 'Fluorescent',
  3: 'Tungsten',
  4: 'Flash',
  5: 'Cloudy',
  6: 'Shade',
  7: 'Color Temperature',
  8: 'Custom 1',
  9: 'Custom 2',
}

// Leica Focus Mode
const FOCUS_MODE: Record<number, string> = {
  0: 'Manual Focus',
  1: 'AFs (Single)',
  2: 'AFc (Continuous)',
}

// Leica Image Quality
const IMAGE_QUALITY: Record<number, string> = {
  1: 'Fine',
  2: 'Basic',
  3: 'DNG',
  4: 'DNG + JPEG Fine',
  5: 'DNG + JPEG Basic',
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  let s = ''
  for (let i = start; i < start + length && i < bytes.length; i++) {
    const byte = bytes[i]
    if (byte === undefined || byte === 0)
      break
    s += String.fromCharCode(byte)
  }
  return s
}

function getNumber(tag: unknown): number | undefined {
  if (typeof tag === 'number')
    return tag
  if (Array.isArray(tag) && typeof tag[0] === 'number')
    return tag[0]
  return undefined
}

function getString(tag: unknown): string | undefined {
  return typeof tag === 'string' ? tag.trim() : undefined
}

export function parseLeicaMakerNote(rawMakerNote: unknown, locale: Locale = 'en'): LeicaVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 12)
    return undefined

  const dv = bytesToDataView(bytes)

  // Leica MakerNote format varies by camera model
  // Try different formats:

  // Format 1: Check for "LEICA" header (some M and S cameras)
  const leicaHeader = ascii(bytes, 0, 5)

  // Format 2: Check for "Panasonic" header (Leica cameras based on Panasonic)
  const panasonicHeader = ascii(bytes, 0, 9)

  let byteOrder: ByteOrder = 'little'
  let offsetBase = 0
  let ifdOffset: number | undefined

  if (leicaHeader === 'LEICA') {
    // Leica proprietary format - IFD typically starts after header
    // Header is usually 8 bytes: "LEICA\x00\x00\x00"
    ifdOffset = 8
    byteOrder = 'big' // Leica M cameras typically use big-endian
  }
  else if (panasonicHeader === 'Panasonic') {
    // Leica cameras based on Panasonic (D-Lux, V-Lux, C-Lux, etc.)
    ifdOffset = 12
    byteOrder = 'little'
  }
  else {
    // Try to find embedded TIFF header
    const embedded = findEmbeddedTiffHeader(bytes)
    if (embedded) {
      byteOrder = embedded.byteOrder
      offsetBase = embedded.base
      ifdOffset = embedded.ifdOffset
    }
    else {
      // Try standard IFD detection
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
  }

  if (ifdOffset === undefined)
    return undefined

  const { tags } = parseIfd(dv, ifdOffset, byteOrder, offsetBase)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  // Film Mode (tag 0x0303 for some Leica cameras)
  const filmModeTag = tags[0x0303] || tags[0x0044] // Try Panasonic-style tag too
  const filmModeCode = getNumber(filmModeTag?.value)

  // White Balance (tag 0x0301 or 0x0003)
  const whiteBalanceTag = tags[0x0301] || tags[0x0003]
  const whiteBalanceCode = getNumber(whiteBalanceTag?.value)

  // Focus Mode (tag 0x0007)
  const focusModeTag = tags[0x0007]
  const focusModeCode = getNumber(focusModeTag?.value)

  // Image Quality (tag 0x0001)
  const imageQualityTag = tags[0x0001]
  const imageQualityCode = getNumber(imageQualityTag?.value)

  // Lens Model (tag 0x0300 or 0x0095)
  const lensModelTag = tags[0x0300] || tags[0x0095]
  const lensModel = getString(lensModelTag?.value)

  // Serial Number (tag 0x0305 or internal serial)
  const serialNumberTag = tags[0x0305]
  const serialNumber = getString(serialNumberTag?.value)

  // Exposure Mode
  const exposureModeTag = tags[0x0008]
  const exposureMode = getString(exposureModeTag?.value)

  return {
    vendor: 'leica',
    filmMode: filmModeCode !== undefined
      ? { code: filmModeCode, name: translate('leicaFilmMode', FILM_MODE[filmModeCode], locale) }
      : undefined,
    whiteBalance: whiteBalanceCode !== undefined
      ? { code: whiteBalanceCode, name: translate('leicaWhiteBalance', WHITE_BALANCE[whiteBalanceCode], locale) }
      : undefined,
    focusMode: focusModeCode !== undefined
      ? { code: focusModeCode, name: translate('leicaFocusMode', FOCUS_MODE[focusModeCode], locale) }
      : undefined,
    imageQuality: imageQualityCode !== undefined
      ? { code: imageQualityCode, name: translate('leicaImageQuality', IMAGE_QUALITY[imageQualityCode], locale) }
      : undefined,
    lensModel,
    exposureMode,
    serialNumber,
    makerNoteTags,
  }
}

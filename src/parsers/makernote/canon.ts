import type { Locale } from '../../i18n'
import type { CanonVendorData } from '../../types'
import { translate } from '../../i18n'
import { bytesToDataView, findEmbeddedTiffHeader, findLikelyIfdOffset, parseIfd, toHexTagId } from './tiff'

// Canon Picture Style
const PICTURE_STYLE: Record<number, string> = {
  0x00: 'None',
  0x01: 'Standard',
  0x02: 'Portrait',
  0x03: 'High Saturation',
  0x04: 'Adobe RGB',
  0x05: 'Low Saturation',
  0x06: 'CM Set 1',
  0x07: 'CM Set 2',
  0x21: 'User Defined 1',
  0x22: 'User Defined 2',
  0x23: 'User Defined 3',
  0x41: 'PC 1',
  0x42: 'PC 2',
  0x43: 'PC 3',
  0x81: 'Standard',
  0x82: 'Portrait',
  0x83: 'Landscape',
  0x84: 'Neutral',
  0x85: 'Faithful',
  0x86: 'Monochrome',
  0x87: 'Auto',
  0x88: 'Fine Detail',
}

// Canon Focus Mode (from CameraSettings tag index 7)
const FOCUS_MODE: Record<number, string> = {
  0: 'One-Shot AF',
  1: 'AI Servo AF',
  2: 'AI Focus AF',
  3: 'Manual Focus',
  4: 'Single',
  5: 'Continuous',
  6: 'Manual Focus',
  16: 'Pan Focus',
  256: 'AF + MF',
  512: 'Movie Snap Focus',
  519: 'Movie Servo AF',
}

// Canon Continuous Drive Mode (from CameraSettings tag index 5)
const CONTINUOUS_DRIVE: Record<number, string> = {
  0: 'Single',
  1: 'Continuous',
  2: 'Movie',
  3: 'Continuous, Speed Priority',
  4: 'Continuous, Low',
  5: 'Continuous, High',
  6: 'Silent Single',
  9: 'Single, Silent',
  10: 'Continuous, Silent',
}

// Canon Flash Mode (from CameraSettings tag index 4)
const FLASH_MODE: Record<number, string> = {
  0: 'Off',
  1: 'Auto',
  2: 'On',
  3: 'Red-eye reduction',
  4: 'Slow-sync',
  5: 'Red-eye reduction (Auto)',
  6: 'Red-eye reduction (On)',
  16: 'External flash',
}

// Canon Quality (from CameraSettings tag index 3)
const QUALITY_MODE: Record<number, string> = {
  1: 'Economy',
  2: 'Normal',
  3: 'Fine',
  4: 'RAW',
  5: 'Superfine',
  7: 'CRAW',
  130: 'Normal Movie',
  131: 'Movie (2)',
}

// Canon Image Stabilization (from CameraSettings tag index 22)
const IMAGE_STABILIZATION: Record<number, string> = {
  0: 'Off',
  1: 'On',
  2: 'Shoot Only',
  3: 'Panning',
  4: 'Dynamic',
  256: 'Off (2)',
  257: 'On (2)',
  258: 'Shoot Only (2)',
  259: 'Panning (2)',
  260: 'Dynamic (2)',
}

// Canon AF Area Mode (from AFInfo tag)
const AF_AREA_MODE: Record<number, string> = {
  0: 'Off (Manual Focus)',
  1: 'AF Point Expansion (surround)',
  2: 'Single-point AF',
  4: 'Auto',
  5: 'Face Detect AF',
  6: 'Face + Tracking',
  7: 'Zone AF',
  8: 'AF Point Expansion (4 point)',
  9: 'Spot AF',
  10: 'AF Point Expansion (8 point)',
  11: 'Flexizone Multi (49 point)',
  12: 'Flexizone Multi (9 point)',
  13: 'Flexizone Single',
  14: 'Large Zone AF',
}

function getNumber(tag: unknown): number | undefined {
  if (typeof tag === 'number')
    return tag
  if (Array.isArray(tag) && typeof tag[0] === 'number')
    return tag[0]
  return undefined
}

function getString(tag: unknown): string | undefined {
  return typeof tag === 'string' ? tag : undefined
}

function getArrayNumber(arr: unknown, index: number): number | undefined {
  if (Array.isArray(arr) && typeof arr[index] === 'number')
    return arr[index]
  return undefined
}

export function parseCanonMakerNote(rawMakerNote: unknown, locale: Locale = 'en'): CanonVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 16)
    return undefined

  const embedded = findEmbeddedTiffHeader(bytes)
  const dv = bytesToDataView(bytes)

  let byteOrder: 'little' | 'big' = 'little'
  let offsetBase = 0
  let ifdOffset: number | undefined

  if (embedded) {
    byteOrder = embedded.byteOrder
    offsetBase = embedded.base
    ifdOffset = embedded.ifdOffset
  }
  else {
    // Canon typically uses little-endian without embedded TIFF header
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

  // CameraSettings (tag 0x0001) - array of values
  const cameraSettings = tags[0x0001]?.value

  // Extract values from CameraSettings array
  const qualityCode = getArrayNumber(cameraSettings, 3)
  const flashModeCode = getArrayNumber(cameraSettings, 4)
  const continuousDriveCode = getArrayNumber(cameraSettings, 5)
  const focusModeCode = getArrayNumber(cameraSettings, 7)
  const imageStabilizationCode = getArrayNumber(cameraSettings, 22)

  // Picture Style (tag 0x00a9 or from ProcessingInfo 0x00a0)
  const pictureStyleTag = tags[0x00A9]
  let pictureStyleCode = getNumber(pictureStyleTag?.value)

  // Try ProcessingInfo if direct tag not found
  if (pictureStyleCode === undefined) {
    const processingInfo = tags[0x00A0]?.value
    pictureStyleCode = getArrayNumber(processingInfo, 4)
  }

  // AF Area Mode from AFInfo (tag 0x0012)
  const afInfo = tags[0x0012]?.value
  const afAreaModeCode = getArrayNumber(afInfo, 1)

  // Lens Model (tag 0x0095)
  const lensModelTag = tags[0x0095]
  const lensModel = getString(lensModelTag?.value)

  // Lens Type (tag 0x0016 in LensInfo or from camera model specific locations)
  const lensInfo = tags[0x00B4]?.value
  const lensType = getArrayNumber(lensInfo, 0)

  return {
    vendor: 'canon',
    pictureStyle: pictureStyleCode !== undefined
      ? { code: pictureStyleCode, name: translate('canonPictureStyle', PICTURE_STYLE[pictureStyleCode], locale) }
      : undefined,
    qualityMode: qualityCode !== undefined
      ? { code: qualityCode, name: translate('canonQualityMode', QUALITY_MODE[qualityCode], locale) }
      : undefined,
    focusMode: focusModeCode !== undefined
      ? { code: focusModeCode, name: translate('canonFocusMode', FOCUS_MODE[focusModeCode], locale) }
      : undefined,
    afAreaMode: afAreaModeCode !== undefined
      ? { code: afAreaModeCode, name: translate('canonAfAreaMode', AF_AREA_MODE[afAreaModeCode], locale) }
      : undefined,
    continuousDrive: continuousDriveCode !== undefined
      ? { code: continuousDriveCode, name: translate('canonContinuousDrive', CONTINUOUS_DRIVE[continuousDriveCode], locale) }
      : undefined,
    flashMode: flashModeCode !== undefined
      ? { code: flashModeCode, name: translate('canonFlashMode', FLASH_MODE[flashModeCode], locale) }
      : undefined,
    imageStabilization: imageStabilizationCode !== undefined
      ? { code: imageStabilizationCode, name: translate('canonImageStabilization', IMAGE_STABILIZATION[imageStabilizationCode], locale) }
      : undefined,
    lensType,
    lensModel,
    makerNoteTags,
  }
}

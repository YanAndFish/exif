import type { Locale } from '../../i18n'
import type { NikonVendorData } from '../../types'
import type { ByteOrder } from './tiff'
import { translate } from '../../i18n'
import { bytesToDataView, parseIfd, toHexTagId } from './tiff'

// Nikon Picture Control
const PICTURE_CONTROL: Record<number, string> = {
  0: 'Standard',
  1: 'Neutral',
  2: 'Vivid',
  3: 'Monochrome',
  4: 'Portrait',
  5: 'Landscape',
  6: 'Flat',
  7: 'Auto',
  100: 'N-Log (Custom)',
  101: 'N-Log (Color)',
}

// Nikon Active D-Lighting
const ACTIVE_D_LIGHTING: Record<number, string> = {
  0: 'Off',
  1: 'Low',
  3: 'Normal',
  5: 'High',
  7: 'Extra High',
  8: 'Extra High 1',
  9: 'Extra High 2',
  10: 'Extra High 3',
  11: 'Extra High 4',
  65535: 'Auto',
}

// Nikon Vignette Control
const VIGNETTE_CONTROL: Record<number, string> = {
  0: 'Off',
  1: 'Low',
  3: 'Normal',
  5: 'High',
}

// Nikon AF Area Mode
const AF_AREA_MODE: Record<number, string> = {
  0: 'Single Area',
  1: 'Dynamic Area',
  2: 'Dynamic Area (closest subject)',
  3: 'Group Dynamic',
  4: 'Dynamic Area (9 points)',
  5: 'Dynamic Area (21 points)',
  6: 'Dynamic Area (51 points)',
  7: 'Dynamic Area (51 points, 3D-tracking)',
  8: 'Auto-area',
  9: 'Dynamic Area (3D-tracking)',
  10: 'Single Area (wide)',
  11: 'Dynamic Area (wide)',
  12: 'Dynamic Area (wide, 3D-tracking)',
  13: 'Group-area AF',
  14: 'Dynamic Area (25 points)',
  15: 'Dynamic Area (72 points)',
  16: 'Group-area AF (HL)',
  17: 'Group-area AF (VL)',
  18: 'Dynamic Area (153 points)',
  128: 'Single',
  129: 'Auto (9 points)',
  130: 'Subject Tracking (9 points)',
  131: 'Auto (21 points)',
  132: 'Subject Tracking (21 points)',
  133: 'Auto (51 points)',
  134: 'Subject Tracking (51 points)',
  135: '3D-tracking',
  136: 'Auto',
  192: 'Pinpoint',
  193: 'Single',
  195: 'Wide (S)',
  196: 'Wide (L)',
  197: 'Auto',
  198: 'Subject Tracking',
  199: '3D-tracking',
}

// Nikon VR Mode
const VR_MODE: Record<number, string> = {
  0: 'Off',
  1: 'On (Normal)',
  2: 'On (Active)',
  3: 'On (Sport)',
}

// Nikon High ISO Noise Reduction
const HIGH_ISO_NOISE_REDUCTION: Record<number, string> = {
  0: 'Off',
  1: 'Minimal',
  2: 'Low',
  3: 'Medium Low',
  4: 'Normal',
  5: 'Medium High',
  6: 'High',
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
  return typeof tag === 'string' ? tag : undefined
}

export function parseNikonMakerNote(rawMakerNote: unknown, locale: Locale = 'en'): NikonVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 18)
    return undefined

  // Check for Nikon header: "Nikon\x00\x02\x10\x00\x00" or "Nikon\x00\x02\x11\x00\x00"
  const header = ascii(bytes, 0, 5)
  if (header !== 'Nikon')
    return undefined

  // After "Nikon\x00" header, there's version info and then TIFF header
  // Nikon Type 3 MakerNote: offset 10 contains TIFF header
  const tiffStart = 10

  // Check TIFF header at offset 10
  let byteOrder: ByteOrder = 'little'
  if (bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49) {
    byteOrder = 'little'
  }
  else if (bytes[tiffStart] === 0x4D && bytes[tiffStart + 1] === 0x4D) {
    byteOrder = 'big'
  }
  else {
    return undefined
  }

  const dv = bytesToDataView(bytes)

  // Read IFD offset from TIFF header (at tiffStart + 4)
  const littleEndian = byteOrder === 'little'
  const ifdOffsetRel = dv.getUint32(tiffStart + 4, littleEndian)
  const ifdOffset = tiffStart + ifdOffsetRel

  if (ifdOffset >= bytes.byteLength)
    return undefined

  const { tags } = parseIfd(dv, ifdOffset, byteOrder, tiffStart)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  // Focus Mode (tag 0x0007)
  const focusModeTag = tags[0x0007]
  const focusMode = getString(focusModeTag?.value)?.trim()

  // Active D-Lighting (tag 0x0022)
  const activeDLightingTag = tags[0x0022]
  const activeDLightingCode = getNumber(activeDLightingTag?.value)

  // Vignette Control (tag 0x002a)
  const vignetteControlTag = tags[0x002A]
  const vignetteControlCode = getNumber(vignetteControlTag?.value)

  // Picture Control Data (tag 0x0023) - contains Picture Control name
  const pictureControlTag = tags[0x0023]
  let pictureControlCode: number | undefined

  // Picture Control is stored as array, with style code at specific offset
  if (pictureControlTag?.value && Array.isArray(pictureControlTag.value)) {
    const pcData = pictureControlTag.value as number[]
    // Picture Control style is usually at offset 48 or varies by version
    if (pcData.length > 4) {
      pictureControlCode = pcData[4] // Simplified - actual offset varies
    }
  }

  // AF Area Mode (tag 0x0007 in AFInfo or tag 0x0088)
  const afInfoTag = tags[0x0088]
  let afAreaModeCode: number | undefined
  if (afInfoTag?.value && Array.isArray(afInfoTag.value)) {
    const afInfo = afInfoTag.value as number[]
    if (afInfo.length > 1) {
      afAreaModeCode = afInfo[1]
    }
  }

  // VR Mode - from VRInfo (tag 0x00ac) or dedicated tag
  const vrInfoTag = tags[0x00AC]
  let vrModeCode: number | undefined
  if (vrInfoTag?.value && Array.isArray(vrInfoTag.value)) {
    vrModeCode = (vrInfoTag.value as number[])[0]
  }

  // High ISO Noise Reduction (tag 0x00b1)
  const highIsoNRTag = tags[0x00B1]
  const highIsoNRCode = getNumber(highIsoNRTag?.value)

  // Lens Type (tag 0x0083)
  const lensTypeTag = tags[0x0083]
  const lensType = getNumber(lensTypeTag?.value)

  // Lens Info string (tag 0x0084)
  const lensInfoTag = tags[0x0084]
  let lensInfo: string | undefined
  if (lensInfoTag?.value && Array.isArray(lensInfoTag.value)) {
    const info = lensInfoTag.value as Array<number | [number, number]>
    // Format: [minFocal, maxFocal, minAperture, maxAperture] as rationals
    if (info.length >= 4 && info[0] !== undefined && info[1] !== undefined && info[2] !== undefined && info[3] !== undefined) {
      const getFocalLength = (val: number | [number, number]): number => {
        if (Array.isArray(val))
          return val[0] / val[1]
        return val
      }
      const minFocal = getFocalLength(info[0])
      const maxFocal = getFocalLength(info[1])
      const maxAperture = getFocalLength(info[2])
      const minAperture = getFocalLength(info[3])
      lensInfo = `${minFocal}-${maxFocal}mm f/${maxAperture}-${minAperture}`
    }
  }

  return {
    vendor: 'nikon',
    pictureControl: pictureControlCode !== undefined
      ? { code: pictureControlCode, name: translate('nikonPictureControl', PICTURE_CONTROL[pictureControlCode], locale) }
      : undefined,
    activeDLighting: activeDLightingCode !== undefined
      ? { code: activeDLightingCode, name: translate('nikonActiveDLighting', ACTIVE_D_LIGHTING[activeDLightingCode], locale) }
      : undefined,
    vignetteControl: vignetteControlCode !== undefined
      ? { code: vignetteControlCode, name: translate('nikonVignetteControl', VIGNETTE_CONTROL[vignetteControlCode], locale) }
      : undefined,
    focusMode,
    afAreaMode: afAreaModeCode !== undefined
      ? { code: afAreaModeCode, name: translate('nikonAfAreaMode', AF_AREA_MODE[afAreaModeCode], locale) }
      : undefined,
    vrMode: vrModeCode !== undefined
      ? { code: vrModeCode, name: translate('nikonVrMode', VR_MODE[vrModeCode], locale) }
      : undefined,
    highIsoNoiseReduction: highIsoNRCode !== undefined
      ? { code: highIsoNRCode, name: translate('nikonHighIsoNoiseReduction', HIGH_ISO_NOISE_REDUCTION[highIsoNRCode], locale) }
      : undefined,
    lensType,
    lensInfo,
    makerNoteTags,
  }
}

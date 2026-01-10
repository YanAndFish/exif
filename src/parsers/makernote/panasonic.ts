import type { Locale } from '../../i18n'
import type { PanasonicVendorData } from '../../types'
import type { ByteOrder } from './tiff'
import { translate } from '../../i18n'
import { bytesToDataView, parseIfd, toHexTagId } from './tiff'

// Panasonic Photo Style
const PHOTO_STYLE: Record<number, string> = {
  0: 'Standard',
  1: 'Vivid',
  2: 'Natural',
  3: 'Monochrome',
  4: 'Scenery',
  5: 'Portrait',
  6: 'Custom',
  7: 'Cinelike D',
  8: 'Cinelike V',
  9: 'L.Monochrome',
  10: 'Like709',
  11: 'V-Log',
  13: 'L.Monochrome D',
  14: 'Hybrid Log Gamma',
  15: 'V-Log L',
  16: 'Cinelike D2',
  17: 'Cinelike V2',
  18: 'Like2100 (HLG)',
  19: 'Like709 Rec',
  22: 'Film-like 1',
  23: 'Film-like 2',
  24: 'Film-like 3',
  25: 'Real Black and White',
  26: 'Leica Monochrome',
}

// Panasonic Focus Mode
const FOCUS_MODE: Record<number, string> = {
  1: 'Auto',
  2: 'Manual',
  4: 'Auto, Focus button',
  5: 'Auto, Continuous',
  6: 'AF-S',
  7: 'AF-C',
  8: 'AF-F',
}

// Panasonic AF Area Mode
const AF_AREA_MODE: Record<number, string> = {
  0: '1-area',
  1: '1-area (high speed)',
  2: 'Auto',
  3: 'Face Recognition Auto',
  4: 'Tracking',
  5: 'Pinpoint',
  6: '1-area (expanded)',
  7: 'Zone',
  8: 'Wide/Tracking',
  9: 'Multi',
  10: 'Full',
  11: 'Custom Multi',
  12: 'Human Detection',
  13: 'Animal Detection',
  14: 'Auto Detect',
  16: 'Zone (horizontal)',
  17: 'Zone (vertical)',
  18: '1-area+',
  19: 'Tracking+',
}

// Panasonic Image Stabilization
const IMAGE_STABILIZATION: Record<number, string> = {
  2: 'On, Mode 1',
  3: 'Off',
  4: 'On, Mode 2',
  5: 'Panning',
  6: 'On, Mode 3',
}

// Panasonic Macro Mode
const MACRO_MODE: Record<number, string> = {
  1: 'On',
  2: 'Off',
  257: 'Tele-Macro',
  513: 'Macro Zoom',
}

// Panasonic Burst Mode
const BURST_MODE: Record<number, string> = {
  0: 'Off',
  1: 'On',
  2: 'Infinite',
  4: 'Unlimited',
}

// Panasonic Contrast Mode
const CONTRAST_MODE: Record<number, string> = {
  0: 'Normal',
  1: 'Low',
  2: 'High',
  6: 'Medium Low',
  7: 'Medium High',
  256: 'Normal',
  272: 'Low',
  288: 'High',
}

// Panasonic Noise Reduction
const NOISE_REDUCTION: Record<number, string> = {
  0: 'Standard',
  1: 'Low (-1)',
  2: 'High (+1)',
  3: 'Lowest (-2)',
  4: 'Highest (+2)',
}

// Panasonic Intelligent D-Range (iDynamic)
const INTELLIGENT_D_RANGE: Record<number, string> = {
  0: 'Off',
  1: 'Low',
  2: 'Standard',
  3: 'High',
  4: 'Auto',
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

export function parsePanasonicMakerNote(rawMakerNote: unknown, locale: Locale = 'en'): PanasonicVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 20)
    return undefined

  // Check for Panasonic header: "Panasonic\x00\x00\x00"
  const header = ascii(bytes, 0, 9)
  if (header !== 'Panasonic')
    return undefined

  // Panasonic MakerNote uses little-endian, IFD starts at offset 12
  const byteOrder: ByteOrder = 'little'
  const ifdOffset = 12

  const dv = bytesToDataView(bytes)
  const { tags } = parseIfd(dv, ifdOffset, byteOrder, 0)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  // Photo Style (tag 0x0044)
  const photoStyleTag = tags[0x0044]
  const photoStyleCode = getNumber(photoStyleTag?.value)

  // Focus Mode (tag 0x0007)
  const focusModeTag = tags[0x0007]
  const focusModeCode = getNumber(focusModeTag?.value)

  // AF Area Mode (tag 0x000f)
  const afAreaModeTag = tags[0x000F]
  const afAreaModeCode = getNumber(afAreaModeTag?.value)

  // Image Stabilization (tag 0x001a)
  const imageStabilizationTag = tags[0x001A]
  const imageStabilizationCode = getNumber(imageStabilizationTag?.value)

  // Macro Mode (tag 0x001c)
  const macroModeTag = tags[0x001C]
  const macroModeCode = getNumber(macroModeTag?.value)

  // Burst Mode (tag 0x002a)
  const burstModeTag = tags[0x002A]
  const burstModeCode = getNumber(burstModeTag?.value)

  // Contrast Mode (tag 0x002c)
  const contrastModeTag = tags[0x002C]
  const contrastModeCode = getNumber(contrastModeTag?.value)

  // Noise Reduction (tag 0x002d)
  const noiseReductionTag = tags[0x002D]
  const noiseReductionCode = getNumber(noiseReductionTag?.value)

  // Intelligent D-Range / iDynamic (tag 0x0070)
  const intelligentDRangeTag = tags[0x0070]
  const intelligentDRangeCode = getNumber(intelligentDRangeTag?.value)

  return {
    vendor: 'panasonic',
    photoStyle: photoStyleCode !== undefined
      ? { code: photoStyleCode, name: translate('panasonicPhotoStyle', PHOTO_STYLE[photoStyleCode], locale) }
      : undefined,
    focusMode: focusModeCode !== undefined
      ? { code: focusModeCode, name: translate('panasonicFocusMode', FOCUS_MODE[focusModeCode], locale) }
      : undefined,
    afAreaMode: afAreaModeCode !== undefined
      ? { code: afAreaModeCode, name: translate('panasonicAfAreaMode', AF_AREA_MODE[afAreaModeCode], locale) }
      : undefined,
    imageStabilization: imageStabilizationCode !== undefined
      ? { code: imageStabilizationCode, name: translate('panasonicImageStabilization', IMAGE_STABILIZATION[imageStabilizationCode], locale) }
      : undefined,
    macroMode: macroModeCode !== undefined
      ? { code: macroModeCode, name: translate('panasonicMacroMode', MACRO_MODE[macroModeCode], locale) }
      : undefined,
    burstMode: burstModeCode !== undefined
      ? { code: burstModeCode, name: translate('panasonicBurstMode', BURST_MODE[burstModeCode], locale) }
      : undefined,
    contrastMode: contrastModeCode !== undefined
      ? { code: contrastModeCode, name: translate('panasonicContrastMode', CONTRAST_MODE[contrastModeCode], locale) }
      : undefined,
    noiseReduction: noiseReductionCode !== undefined
      ? { code: noiseReductionCode, name: translate('panasonicNoiseReduction', NOISE_REDUCTION[noiseReductionCode], locale) }
      : undefined,
    intelligentDRange: intelligentDRangeCode !== undefined
      ? { code: intelligentDRangeCode, name: translate('panasonicIntelligentDRange', INTELLIGENT_D_RANGE[intelligentDRangeCode], locale) }
      : undefined,
    makerNoteTags,
  }
}

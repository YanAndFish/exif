import type { FujiVendorData } from '../../types'
import { bytesToDataView, parseIfd, toHexTagId } from './tiff'

const FILM_MODE: Record<number, string> = {
  0x000: 'F0/Standard (Provia)',
  0x100: 'F1/Studio Portrait',
  0x110: 'F1a/Studio Portrait Enhanced Saturation',
  0x120: 'F1b/Studio Portrait Smooth Skin Tone (Astia)',
  0x130: 'F1c/Studio Portrait Increased Sharpness',
  0x200: 'F2/Fujichrome (Velvia)',
  0x300: 'F3/Studio Portrait Ex',
  0x400: 'F4/Velvia',
  0x500: 'Pro Neg. Std',
  0x501: 'Pro Neg. Hi',
  0x600: 'Classic Chrome',
  0x700: 'Eterna',
  0x800: 'Classic Negative',
  0x900: 'Bleach Bypass',
  0xA00: 'Nostalgic Neg',
  0xB00: 'Reala ACE',
}

const DYNAMIC_RANGE: Record<number, string> = {
  1: 'Standard',
  3: 'Wide',
}

const DYNAMIC_RANGE_SETTING: Record<number, string> = {
  0x000: 'Auto',
  0x001: 'Manual',
  0x100: 'Standard (100%)',
  0x200: 'Wide1 (230%)',
  0x201: 'Wide2 (400%)',
  0x8000: 'Film Simulation',
}

const FOCUS_MODE: Record<number, string> = {
  0: 'Auto',
  1: 'Manual',
  0xFFFF: 'Movie',
}

const AF_MODE: Record<number, string> = {
  0: 'No',
  1: 'Single Point',
  256: 'Zone',
  512: 'Wide/Tracking',
}

function ascii(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes)
    s += String.fromCharCode(b)
  return s
}

function getNumber(tag: unknown): number | undefined {
  if (typeof tag === 'number')
    return tag
  if (Array.isArray(tag) && typeof tag[0] === 'number')
    return tag[0]
  return undefined
}

export function parseFujiMakerNote(rawMakerNote: unknown): FujiVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 12)
    return undefined

  const header = ascii(bytes.slice(0, 8))
  if (header !== 'FUJIFILM')
    return undefined

  const dv = bytesToDataView(bytes)
  // Fuji: always little-endian; 4 bytes offset at 8 points to IFD (relative to MakerNote start)
  const ifdOffset = dv.getUint32(8, true)
  const { tags } = parseIfd(dv, ifdOffset, 'little', 0)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  const filmMode = tags[0x1401]
  const filmCode = getNumber(filmMode?.value)

  const dynamicRange = tags[0x1400]
  const dynamicRangeCode = getNumber(dynamicRange?.value)

  const dynamicRangeSetting = tags[0x1402]
  const dynamicRangeSettingCode = getNumber(dynamicRangeSetting?.value)

  const focusMode = tags[0x1021]
  const focusModeCode = getNumber(focusMode?.value)

  const afMode = tags[0x1022]
  const afModeCode = getNumber(afMode?.value)

  const focusPixel = tags[0x1023]
  const focusPixelValue = focusPixel?.value
  const focusPixelXY = Array.isArray(focusPixelValue) && typeof focusPixelValue[0] === 'number' && typeof focusPixelValue[1] === 'number'
    ? { x: focusPixelValue[0] as number, y: focusPixelValue[1] as number }
    : undefined

  return {
    vendor: 'fuji',
    filmSimulation: filmCode !== undefined ? { code: filmCode, name: FILM_MODE[filmCode] } : undefined,
    dynamicRange: dynamicRangeCode !== undefined ? { code: dynamicRangeCode, name: DYNAMIC_RANGE[dynamicRangeCode] } : undefined,
    dynamicRangeSetting: dynamicRangeSettingCode !== undefined ? { code: dynamicRangeSettingCode, name: DYNAMIC_RANGE_SETTING[dynamicRangeSettingCode] } : undefined,
    focusMode: focusModeCode !== undefined ? { code: focusModeCode, name: FOCUS_MODE[focusModeCode] } : undefined,
    afMode: afModeCode !== undefined ? { code: afModeCode, name: AF_MODE[afModeCode] } : undefined,
    focusPixel: focusPixelXY,
    makerNoteTags,
  }
}

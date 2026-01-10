import type { Locale } from '../../i18n'
import type { SonyVendorData } from '../../types'
import { translate } from '../../i18n'
import { bytesToDataView, findEmbeddedTiffHeader, findLikelyIfdOffset, parseIfd, toHexTagId } from './tiff'

const CREATIVE_STYLE: Record<string, string> = {
  None: 'None',
  AdobeRGB: 'Adobe RGB',
  Real: 'Real',
  Standard: 'Standard',
  Vivid: 'Vivid',
  Portrait: 'Portrait',
  Landscape: 'Landscape',
  Sunset: 'Sunset',
  Nightview: 'Night View/Portrait',
  BW: 'B&W',
  Neutral: 'Neutral',
  Clear: 'Clear',
  Deep: 'Deep',
  Light: 'Light',
  Autumnleaves: 'Autumn Leaves',
  Sepia: 'Sepia',
  VV2: 'Vivid 2',
  FL: 'FL',
  IN: 'IN',
  SH: 'SH',
}

const PICTURE_EFFECT: Record<number, string> = {
  0: 'Off',
  1: 'Toy Camera',
  2: 'Pop Color',
  3: 'Posterization',
  4: 'Posterization B/W',
  5: 'Retro Photo',
  6: 'Soft High Key',
  7: 'Partial Color (red)',
  8: 'Partial Color (green)',
  9: 'Partial Color (blue)',
  10: 'Partial Color (yellow)',
  13: 'High Contrast Monochrome',
  16: 'Toy Camera (normal)',
  17: 'Toy Camera (cool)',
  18: 'Toy Camera (warm)',
  19: 'Toy Camera (green)',
  20: 'Toy Camera (magenta)',
  32: 'Soft Focus (low)',
  33: 'Soft Focus',
  34: 'Soft Focus (high)',
  48: 'Miniature (auto)',
  49: 'Miniature (top)',
  50: 'Miniature (middle horizontal)',
  51: 'Miniature (bottom)',
  52: 'Miniature (left)',
  53: 'Miniature (middle vertical)',
  54: 'Miniature (right)',
  64: 'HDR Painting (low)',
  65: 'HDR Painting',
  66: 'HDR Painting (high)',
  80: 'Rich-tone Monochrome',
  97: 'Water Color',
  98: 'Water Color 2',
  112: 'Illustration (low)',
  113: 'Illustration',
  114: 'Illustration (high)',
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

export function parseSonyMakerNote(rawMakerNote: unknown, locale: Locale = 'en'): SonyVendorData | undefined {
  if (!rawMakerNote || !Array.isArray(rawMakerNote))
    return undefined

  const bytes = Uint8Array.from(rawMakerNote as number[])
  if (bytes.byteLength < 16)
    return undefined

  const embedded = findEmbeddedTiffHeader(bytes)
  const dv = bytesToDataView(bytes)

  let byteOrder: 'little' | 'big' = 'little'
  let offsetBase = 0
  let ifdOffset = 0

  if (embedded) {
    byteOrder = embedded.byteOrder
    offsetBase = embedded.base
    ifdOffset = embedded.ifdOffset
  }
  else {
    const likely = findLikelyIfdOffset(bytes, 'little') ?? findLikelyIfdOffset(bytes, 'big')
    if (likely === undefined)
      return undefined
    ifdOffset = likely
  }

  const { tags } = parseIfd(dv, ifdOffset, byteOrder, offsetBase)

  const makerNoteTags: Record<string, unknown> = {}
  for (const [idStr, tag] of Object.entries(tags)) {
    const id = Number(idStr)
    makerNoteTags[toHexTagId(id)] = tag.value
  }

  const creativeStyleTag = tags[0xB020]
  const creativeStyleValue = getString(creativeStyleTag?.value)

  const pictureEffectTag = tags[0x200E]
  const pictureEffectCode = getNumber(pictureEffectTag?.value)

  const creativeStyleName = creativeStyleValue ? (CREATIVE_STYLE[creativeStyleValue] ?? creativeStyleValue) : undefined
  const pictureEffectName = pictureEffectCode !== undefined ? PICTURE_EFFECT[pictureEffectCode] : undefined

  return {
    vendor: 'sony',
    creativeStyle: creativeStyleValue ? { value: creativeStyleValue, name: translate('sonyCreativeStyle', creativeStyleName, locale) } : undefined,
    pictureEffect: pictureEffectCode !== undefined ? { code: pictureEffectCode, name: translate('sonyPictureEffect', pictureEffectName, locale) } : undefined,
    makerNoteTags,
  }
}

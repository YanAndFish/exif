import type { ExpandedTags } from 'exifreader'
import type { Locale } from '../../i18n'
import type { CameraInfo, GenericVendor, VendorData } from '../../types'
import { parseCanonMakerNote } from './canon'
import { parseFujiMakerNote } from './fuji'
import { parseGenericMakerNote } from './generic'
import { parseLeicaMakerNote } from './leica'
import { parseNikonMakerNote } from './nikon'
import { parsePanasonicMakerNote } from './panasonic'
import { parseSonyMakerNote } from './sony'

function normalizeMake(make?: string): string {
  return (make ?? '').trim().toUpperCase()
}

function detectGenericVendor(make: string): GenericVendor {
  if (make.includes('OLYMPUS'))
    return 'olympus'
  if (make.includes('OM DIGITAL') || make.includes('OM SYSTEM'))
    return 'om'
  if (make.includes('HASSELBLAD'))
    return 'hasselblad'
  if (make.includes('PHASE ONE'))
    return 'phaseone'
  return 'unknown'
}

export function parseVendor(tags: ExpandedTags, camera: CameraInfo, locale: Locale = 'en'): VendorData | undefined {
  const make = normalizeMake(camera.make)
  const makerNote = (tags.exif as any)?.MakerNote?.value

  // Canon
  if (make.includes('CANON')) {
    // Try parsing MakerNote first
    const canon = parseCanonMakerNote(makerNote, locale)
    if (canon)
      return canon

    // Fallback to exifreader's makerNotes
    if (tags.makerNotes) {
      return {
        vendor: 'canon',
        makerNoteTags: tags.makerNotes as any,
      }
    }
  }

  // Nikon
  if (make.includes('NIKON')) {
    const nikon = parseNikonMakerNote(makerNote, locale)
    if (nikon)
      return nikon
  }

  // Panasonic
  if (make.includes('PANASONIC') || make.includes('LUMIX')) {
    const panasonic = parsePanasonicMakerNote(makerNote, locale)
    if (panasonic)
      return panasonic
  }

  // Leica
  if (make.includes('LEICA')) {
    const leica = parseLeicaMakerNote(makerNote, locale)
    if (leica)
      return leica
  }

  // Fuji
  if (make.includes('FUJIFILM') || make.includes('FUJI')) {
    const fuji = parseFujiMakerNote(makerNote, locale)
    if (fuji)
      return fuji
  }

  // Sony
  if (make.includes('SONY')) {
    const sony = parseSonyMakerNote(makerNote, locale)
    if (sony)
      return sony
  }

  // Pentax (not Ricoh)
  if (make.includes('PENTAX') && !make.includes('RICOH') && tags.makerNotes) {
    return {
      vendor: 'pentax',
      makerNotes: tags.makerNotes as any,
    }
  }

  // Ricoh
  if (make.includes('RICOH') && tags.makerNotes) {
    return {
      vendor: 'ricoh',
      makerNotes: tags.makerNotes as any,
    }
  }

  // Generic fallback
  const genericTags = parseGenericMakerNote(makerNote)
  if (genericTags) {
    return {
      vendor: detectGenericVendor(make),
      makerNoteTags: genericTags,
    }
  }

  return undefined
}

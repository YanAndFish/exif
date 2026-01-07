import type { ExpandedTags } from 'exifreader'
import type { CameraInfo, GenericVendor, VendorData } from '../../types'
import { parseFujiMakerNote } from './fuji'
import { parseGenericMakerNote } from './generic'
import { parseSonyMakerNote } from './sony'

function normalizeMake(make?: string): string {
  return (make ?? '').trim().toUpperCase()
}

function detectGenericVendor(make: string): GenericVendor {
  if (make.includes('NIKON'))
    return 'nikon'
  if (make.includes('PANASONIC'))
    return 'panasonic'
  if (make.includes('OLYMPUS'))
    return 'olympus'
  if (make.includes('OM DIGITAL') || make.includes('OM SYSTEM'))
    return 'om'
  if (make.includes('LEICA'))
    return 'leica'
  if (make.includes('HASSELBLAD'))
    return 'hasselblad'
  if (make.includes('PHASE ONE'))
    return 'phaseone'
  return 'unknown'
}

export function parseVendor(tags: ExpandedTags, camera: CameraInfo): VendorData | undefined {
  const make = normalizeMake(camera.make)

  if (make.includes('CANON') && tags.makerNotes) {
    return {
      vendor: 'canon',
      makerNotes: tags.makerNotes as any,
    }
  }

  if ((make.includes('PENTAX') || make.includes('RICOH')) && tags.makerNotes) {
    return {
      vendor: 'pentax',
      makerNotes: tags.makerNotes as any,
    }
  }

  const makerNote = (tags.exif as any)?.MakerNote?.value

  if (make.includes('FUJIFILM') || make.includes('FUJI')) {
    const fuji = parseFujiMakerNote(makerNote)
    if (fuji)
      return fuji
  }

  if (make.includes('SONY')) {
    const sony = parseSonyMakerNote(makerNote)
    if (sony)
      return sony
  }

  const genericTags = parseGenericMakerNote(makerNote)
  if (genericTags) {
    return {
      vendor: detectGenericVendor(make),
      makerNoteTags: genericTags,
    }
  }

  return undefined
}

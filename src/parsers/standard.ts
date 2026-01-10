import type { ExpandedTags } from 'exifreader'
import type { CameraInfo, DateTimeInfo, ExposureInfo, GPSInfo, ImageInfo } from '../types'

interface AnyTag {
  value?: unknown
  description?: unknown
  computed?: unknown
}

type AnyTagGroup = Record<string, AnyTag | undefined> | undefined

function getString(tag?: AnyTag): string | undefined {
  if (!tag)
    return undefined

  const computed = tag.computed
  if (typeof computed === 'string')
    return computed
  if (Array.isArray(computed) && computed.every(v => typeof v === 'string'))
    return (computed as string[]).join(', ')

  const desc = tag.description
  if (typeof desc === 'string')
    return desc
  if (Array.isArray(desc) && desc.every(v => typeof v === 'string'))
    return (desc as string[]).join(', ')

  const value = tag.value
  if (typeof value === 'string')
    return value
  if (Array.isArray(value) && value.every(v => typeof v === 'string'))
    return (value as string[]).join(', ')

  return undefined
}

function getNumber(tag?: AnyTag): number | undefined {
  if (!tag)
    return undefined

  const computed = tag.computed
  if (typeof computed === 'number' && Number.isFinite(computed))
    return computed

  const value = tag.value
  if (typeof value === 'number' && Number.isFinite(value))
    return value

  const desc = tag.description
  if (typeof desc === 'string') {
    const n = Number(desc)
    if (Number.isFinite(n))
      return n
  }

  return undefined
}

function getFirstNumber(tag?: AnyTag): number | undefined {
  if (!tag)
    return undefined

  const n = getNumber(tag)
  if (n !== undefined)
    return n

  const value = tag.value
  if (Array.isArray(value) && typeof value[0] === 'number' && Number.isFinite(value[0]))
    return value[0]

  const computed = tag.computed
  if (Array.isArray(computed) && typeof computed[0] === 'number' && Number.isFinite(computed[0]))
    return computed[0]

  return undefined
}

function parseFractionSeconds(text?: string): number | undefined {
  if (!text)
    return undefined

  const trimmed = text.trim()
  if (!trimmed)
    return undefined

  const fracMatch = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(trimmed)
  if (fracMatch) {
    const num = Number(fracMatch[1])
    const den = Number(fracMatch[2])
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0)
      return num / den
    return undefined
  }

  const n = Number(trimmed)
  if (Number.isFinite(n))
    return n

  return undefined
}

function formatFNumber(n?: number): string | undefined {
  if (n === undefined)
    return undefined
  const rounded = Math.round(n * 10) / 10
  return `f/${rounded}`
}

function parseShutterSpeed(exif: AnyTagGroup): ExposureInfo['shutterSpeed'] {
  const exposureTime = exif?.ExposureTime
  const exposureTimeSeconds = getNumber(exposureTime) ?? parseFractionSeconds(typeof exposureTime?.description === 'string' ? exposureTime.description : undefined)
  if (exposureTimeSeconds !== undefined) {
    return {
      seconds: exposureTimeSeconds,
      display: typeof exposureTime?.description === 'string' ? exposureTime.description : undefined,
      sourceTag: 'ExposureTime',
    }
  }

  const shutterSpeedValue = exif?.ShutterSpeedValue
  const tv = getNumber(shutterSpeedValue)
  if (tv !== undefined) {
    // Tv = log2(1/t) => t = 2^(-Tv)
    const seconds = 2 ** (-tv)
    return {
      seconds,
      display: typeof shutterSpeedValue?.description === 'string' ? shutterSpeedValue.description : undefined,
      sourceTag: 'ShutterSpeedValue',
    }
  }

  return undefined
}

function parseAperture(exif: AnyTagGroup): ExposureInfo['aperture'] {
  const fNumberTag = exif?.FNumber
  const fNumber = getNumber(fNumberTag)
  if (fNumber !== undefined) {
    return {
      fNumber,
      display: formatFNumber(fNumber),
      sourceTag: 'FNumber',
    }
  }

  const apertureValueTag = exif?.ApertureValue
  const av = getNumber(apertureValueTag)
  if (av !== undefined) {
    // Av = log2(N^2) => N = 2^(Av/2)
    const n = 2 ** (av / 2)
    return {
      fNumber: n,
      display: formatFNumber(n),
      sourceTag: 'ApertureValue',
    }
  }

  return undefined
}

export function parseStandard(tags: ExpandedTags): {
  camera: CameraInfo
  exposure: ExposureInfo
  datetime: DateTimeInfo
  image: ImageInfo
  gps?: GPSInfo
} {
  const exif = tags.exif as unknown as AnyTagGroup

  const camera: CameraInfo = {
    make: getString(exif?.Make),
    model: getString(exif?.Model),
    lensMake: getString(exif?.LensMake),
    lensModel: getString(exif?.LensModel),
    serialNumber: getString((exif as any)?.BodySerialNumber) ?? getString((exif as any)?.SerialNumber),
  }

  const exposure: ExposureInfo = {
    shutterSpeed: parseShutterSpeed(exif),
    aperture: parseAperture(exif),
    iso: getFirstNumber(exif?.ISOSpeedRatings),
    exposureCompensationEV: getNumber(exif?.ExposureBiasValue),
    exposureProgram: getString(exif?.ExposureProgram),
    exposureMode: getString(exif?.ExposureMode),
    meteringMode: getString(exif?.MeteringMode),
    flash: getString(exif?.Flash),
    focalLengthMm: getNumber(exif?.FocalLength),
    focalLength35mmEq: getFirstNumber(exif?.FocalLengthIn35mmFilm) ?? getNumber((tags.composite as any)?.FocalLength35efl),
    whiteBalance: getString(exif?.WhiteBalance),
    lightSource: getString(exif?.LightSource),
    sceneCaptureType: getString(exif?.SceneCaptureType),
    sensitivityType: getString(exif?.SensitivityType),
    digitalZoomRatio: getNumber(exif?.DigitalZoomRatio),
    contrast: getString(exif?.Contrast),
    saturation: getString(exif?.Saturation),
    sharpness: getString(exif?.Sharpness),
  }

  const datetime: DateTimeInfo = {
    dateTime: getString(exif?.DateTime),
    dateTimeOriginal: getString(exif?.DateTimeOriginal),
    dateTimeDigitized: getString(exif?.DateTimeDigitized),
    offsetTime: getString(exif?.OffsetTime),
    offsetTimeOriginal: getString(exif?.OffsetTimeOriginal),
    offsetTimeDigitized: getString(exif?.OffsetTimeDigitized),
  }

  const fileGroup = tags.file as any
  const fileTypeTag = fileGroup?.FileType
  const fileType = typeof fileTypeTag === 'string'
    ? fileTypeTag
    : typeof fileTypeTag?.description === 'string'
      ? fileTypeTag.description
      : typeof fileTypeTag?.value === 'string'
        ? fileTypeTag.value
        : undefined
  const image: ImageInfo = {
    fileType,
    width: getFirstNumber(exif?.PixelXDimension) ?? getFirstNumber(exif?.ImageWidth) ?? fileGroup?.['Image Width']?.value,
    height: getFirstNumber(exif?.PixelYDimension) ?? getFirstNumber(exif?.ImageLength) ?? fileGroup?.['Image Height']?.value,
    orientation: getString(exif?.Orientation),
    colorSpace: getString(exif?.ColorSpace),
    sceneType: getString(exif?.SceneType),
  }

  const gpsGroup = tags.gps
  const gps: GPSInfo | undefined = gpsGroup
    ? {
        latitude: gpsGroup.Latitude,
        longitude: gpsGroup.Longitude,
        altitude: gpsGroup.Altitude,
      }
    : undefined

  return { camera, exposure, datetime, image, gps }
}

import type { ExpandedTags } from 'exifreader'
import type { FocusInfo, VendorData } from '../types'

interface AnyTag {
  value?: unknown
  computed?: unknown
  description?: unknown
}

type AnyTagGroup = Record<string, AnyTag | undefined> | undefined

function parseSubjectDistance(exif: AnyTagGroup): FocusInfo['subjectDistanceM'] {
  const tag = exif?.SubjectDistance
  if (!tag)
    return undefined

  if (tag.computed === null)
    return null

  if (typeof tag.computed === 'number' && Number.isFinite(tag.computed))
    return tag.computed

  const value = tag.value
  if (Array.isArray(value) && typeof value[0] === 'number' && typeof value[1] === 'number' && value[1] !== 0)
    return (value[0] as number) / (value[1] as number)

  return undefined
}

function parsePoint2(tag?: AnyTag): { x: number, y: number } | undefined {
  if (!tag)
    return undefined

  const value = tag.value
  if (Array.isArray(value) && typeof value[0] === 'number' && typeof value[1] === 'number') {
    return { x: value[0] as number, y: value[1] as number }
  }
  return undefined
}

function parseSubjectArea(exif: AnyTagGroup): FocusInfo['subjectArea'] {
  const tag = exif?.SubjectArea
  if (!tag)
    return undefined

  const value = tag.value
  if (!Array.isArray(value) || value.length < 2)
    return undefined

  const nums = value.filter(v => typeof v === 'number') as number[]
  if (nums.length < 2)
    return undefined

  const [x, y] = nums
  if (nums.length === 2)
    return { x, y }
  if (nums.length === 3)
    return { x, y, diameter: nums[2] }
  if (nums.length >= 4)
    return { x, y, width: nums[2], height: nums[3] }

  return undefined
}

export function parseFocus(tags: ExpandedTags, vendor?: VendorData): FocusInfo | undefined {
  const exif = tags.exif as unknown as AnyTagGroup

  const subjectDistanceM = parseSubjectDistance(exif)
  const subjectLocation = parsePoint2(exif?.SubjectLocation)
  const subjectArea = parseSubjectArea(exif)

  let focusPoint: FocusInfo['focusPoint']
  if (vendor?.vendor === 'fuji' && vendor.focusPixel) {
    focusPoint = { x: vendor.focusPixel.x, y: vendor.focusPixel.y, source: 'fuji' }
  }

  if (subjectDistanceM === undefined && !subjectLocation && !subjectArea && !focusPoint)
    return undefined

  return {
    subjectDistanceM,
    subjectLocation,
    subjectArea,
    focusPoint,
  }
}

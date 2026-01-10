import type { ExpandedTags } from 'exifreader'
import type { Buffer } from 'node:buffer'
import type { Locale } from './i18n'
import type { ExifResult, ExposureInfo, ImageInfo } from './types'
import * as ExifReader from 'exifreader'
import { translate } from './i18n'
import { parseFocus } from './parsers/focus'
import { parseVendor } from './parsers/makernote'
import { parseStandard } from './parsers/standard'

export type ReadExifInput = string | Buffer | ArrayBuffer

export interface ReadExifOptions {
  /**
   * 输出语言，默认 'en'
   */
  locale?: Locale
}

/**
 * 对 ExposureInfo 中的枚举字段应用翻译
 */
function localizeExposure(exposure: ExposureInfo, locale: Locale): ExposureInfo {
  return {
    ...exposure,
    exposureProgram: translate('exposureProgram', exposure.exposureProgram, locale),
    exposureMode: translate('exposureMode', exposure.exposureMode, locale),
    meteringMode: translate('meteringMode', exposure.meteringMode, locale),
    flash: translate('flash', exposure.flash, locale),
    whiteBalance: translate('whiteBalance', exposure.whiteBalance, locale),
    lightSource: translate('lightSource', exposure.lightSource, locale),
    sceneCaptureType: translate('sceneCaptureType', exposure.sceneCaptureType, locale),
    sensitivityType: translate('sensitivityType', exposure.sensitivityType, locale),
    contrast: translate('contrast', exposure.contrast, locale),
    saturation: translate('saturation', exposure.saturation, locale),
    sharpness: translate('sharpness', exposure.sharpness, locale),
  }
}

/**
 * 对 ImageInfo 中的枚举字段应用翻译
 */
function localizeImage(image: ImageInfo, locale: Locale): ImageInfo {
  return {
    ...image,
    orientation: translate('orientation', image.orientation, locale),
    sceneType: translate('sceneType', image.sceneType, locale),
  }
}

export async function readExif(input: ReadExifInput, options?: ReadExifOptions): Promise<ExifResult> {
  const locale = options?.locale ?? 'en'

  const exifOptions = {
    expanded: true,
    includeUnknown: true,
    computed: true,
  } as const

  // Node ESM 下导入 CJS 时，`import * as ExifReader` 可能只在 `default` 上有导出
  const load = (ExifReader as any).load ?? (ExifReader as any).default?.load
  if (typeof load !== 'function')
    throw new TypeError('exifreader: load is not a function')

  const raw = await Promise.resolve(
    // exifreader 的 overload 对输入类型较敏感，这里做一次收敛
    load(input as any, exifOptions as any),
  ) as ExpandedTags

  const { camera, exposure, datetime, image, gps } = parseStandard(raw)
  const vendor = parseVendor(raw, camera, locale)
  const focus = parseFocus(raw, vendor)

  return {
    camera,
    exposure: localizeExposure(exposure, locale),
    datetime,
    image: localizeImage(image, locale),
    gps,
    focus,
    vendor,
    raw,
  }
}

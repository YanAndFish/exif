import type { ExpandedTags } from 'exifreader'
import type { Buffer } from 'node:buffer'
import type { ExifResult } from './types'
import * as ExifReader from 'exifreader'
import { parseFocus } from './parsers/focus'
import { parseVendor } from './parsers/makernote'
import { parseStandard } from './parsers/standard'

export type ReadExifInput = string | Buffer | ArrayBuffer

export async function readExif(input: ReadExifInput): Promise<ExifResult> {
  const options = {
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
    load(input as any, options as any),
  ) as ExpandedTags

  const { camera, exposure, datetime, image, gps } = parseStandard(raw)
  const vendor = parseVendor(raw, camera)
  const focus = parseFocus(raw, vendor)

  return {
    camera,
    exposure,
    datetime,
    image,
    gps,
    focus,
    vendor,
    raw,
  }
}

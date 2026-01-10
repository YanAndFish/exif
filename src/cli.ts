#!/usr/bin/env node

import type { Locale } from './i18n'
import { writeFile } from 'node:fs/promises'
import process from 'node:process'
import { getSupportedLocales, isLocaleSupported } from './i18n'
import { readExif } from './reader'

type CliRecord = {
  file: string
} & Awaited<ReturnType<typeof readExif>>

function printHelp(): void {
  const locales = getSupportedLocales().join(', ')
  // eslint-disable-next-line no-console
  console.log(`
exif <file...> [--json] [--fields camera,exposure,vendor,...] [--output out.json] [--locale <lang>]

选项:
  --json            以 JSON 输出到 stdout
  --fields <list>   仅输出指定字段（逗号分隔）。可选: camera,exposure,datetime,image,gps,focus,vendor,raw
  --output <path>   写入 JSON 到文件（会自动 pretty-print）
  --locale <lang>   输出语言（可选: ${locales}），默认: en
  -h, --help        显示帮助
`)
}

function parseArgs(argv: string[]): {
  files: string[]
  json: boolean
  fields?: string[]
  output?: string
  locale: Locale
} {
  const files: string[] = []
  let json = false
  let fields: string[] | undefined
  let output: string | undefined
  let locale: Locale = 'en'

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!
    if (a === '--json') {
      json = true
    }
    else if (a === '--fields') {
      const v = argv[i + 1]
      i++
      fields = v ? v.split(',').map(s => s.trim()).filter(Boolean) : []
    }
    else if (a === '--output') {
      const v = argv[i + 1]
      i++
      output = v
    }
    else if (a === '--locale') {
      const v = argv[i + 1]
      i++
      if (v && isLocaleSupported(v)) {
        locale = v
      }
      else {
        const supported = getSupportedLocales().join(', ')
        throw new Error(`不支持的语言: ${v}，可选: ${supported}`)
      }
    }
    else if (a === '-h' || a === '--help') {
      printHelp()
      process.exit(0)
    }
    else if (a.startsWith('-')) {
      throw new Error(`未知参数: ${a}`)
    }
    else {
      files.push(a)
    }
  }

  return { files, json, fields, output, locale }
}

function applyFields(record: CliRecord, fields?: string[]): Record<string, unknown> {
  if (!fields || fields.length === 0)
    return record as unknown as Record<string, unknown>

  const out: Record<string, unknown> = { file: record.file }
  for (const f of fields) {
    if (f === 'file')
      continue
    if (Object.prototype.hasOwnProperty.call(record, f))
      out[f] = (record as any)[f]
  }
  return out
}

function printHuman(record: CliRecord): void {
  const { camera, exposure, datetime, image, gps, focus, vendor } = record

  // eslint-disable-next-line no-console
  console.log(`\n${record.file}`)
  // eslint-disable-next-line no-console
  console.log(`  相机: ${[camera.make, camera.model].filter(Boolean).join(' ')}${camera.lensModel ? ` | 镜头: ${camera.lensModel}` : ''}`)
  // eslint-disable-next-line no-console
  console.log(`  曝光: ${exposure.shutterSpeed?.display ?? exposure.shutterSpeed?.seconds ?? '-'}s | ${exposure.aperture?.display ?? (exposure.aperture?.fNumber ? `f/${exposure.aperture.fNumber}` : '-')} | ISO ${exposure.iso ?? '-'} | 焦距 ${exposure.focalLengthMm ? `${Math.round(exposure.focalLengthMm)}mm` : '-'}`)
  // eslint-disable-next-line no-console
  console.log(`  时间: ${datetime.dateTimeOriginal ?? datetime.dateTime ?? '-'}`)
  // eslint-disable-next-line no-console
  console.log(`  图片: ${image.fileType ?? '-'} ${image.width ?? '-'}x${image.height ?? '-'}${image.orientation ? ` | ${image.orientation}` : ''}`)

  if (gps?.latitude !== undefined && gps?.longitude !== undefined) {
    // eslint-disable-next-line no-console
    console.log(`  GPS: ${gps.latitude}, ${gps.longitude}${gps.altitude !== undefined ? ` | ${gps.altitude}m` : ''}`)
  }

  if (focus) {
    // eslint-disable-next-line no-console
    console.log(`  对焦: 距离 ${focus.subjectDistanceM ?? '-'}m${focus.focusPoint ? ` | 对焦点(${focus.focusPoint.source ?? 'vendor'}): ${focus.focusPoint.x},${focus.focusPoint.y}` : ''}`)
  }

  if (vendor) {
    if (vendor.vendor === 'fuji') {
      // eslint-disable-next-line no-console
      console.log(`  厂商(Fuji): 胶片模拟 ${vendor.filmSimulation?.name ?? vendor.filmSimulation?.code ?? '-'} | DR ${vendor.dynamicRangeSetting?.name ?? vendor.dynamicRangeSetting?.code ?? '-'}`)
    }
    else if (vendor.vendor === 'sony') {
      // eslint-disable-next-line no-console
      console.log(`  厂商(Sony): CreativeStyle ${vendor.creativeStyle?.name ?? vendor.creativeStyle?.value ?? '-'} | PictureEffect ${vendor.pictureEffect?.name ?? vendor.pictureEffect?.code ?? '-'}`)
    }
    else {
      // eslint-disable-next-line no-console
      console.log(`  厂商: ${vendor.vendor}`)
    }
  }
}

async function main(): Promise<void> {
  const { files, json, fields, output, locale } = parseArgs(process.argv.slice(2))
  if (files.length === 0) {
    printHelp()
    process.exit(1)
  }

  const records: CliRecord[] = []
  for (const file of files) {
    try {
      const result = await readExif(file, { locale })
      records.push({ file, ...result })
    }
    catch (error) {
      console.error(`${file}: 解析失败`, error)
      process.exitCode = 1
    }
  }

  if (records.length === 0)
    return

  const payload = records.length === 1
    ? applyFields(records[0]!, fields)
    : records.map(r => applyFields(r, fields))

  if (output) {
    await writeFile(output, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    return
  }

  if (json) {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(payload, null, 2))
    return
  }

  for (const r of records)
    printHuman(r)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

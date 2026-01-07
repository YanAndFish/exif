export interface FujiVendorData {
  vendor: 'fuji'

  filmSimulation?: {
    code: number
    name?: string
  }

  dynamicRange?: {
    code: number
    name?: string
  }

  dynamicRangeSetting?: {
    code: number
    name?: string
  }

  focusMode?: {
    code: number
    name?: string
  }

  afMode?: {
    code: number
    name?: string
  }

  focusPixel?: {
    x: number
    y: number
  }

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

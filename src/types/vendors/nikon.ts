export interface NikonVendorData {
  vendor: 'nikon'

  pictureControl?: {
    code: number
    name?: string
  }

  activeDLighting?: {
    code: number
    name?: string
  }

  vignetteControl?: {
    code: number
    name?: string
  }

  focusMode?: string

  afAreaMode?: {
    code: number
    name?: string
  }

  vrMode?: {
    code: number
    name?: string
  }

  highIsoNoiseReduction?: {
    code: number
    name?: string
  }

  lensType?: number
  lensInfo?: string

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

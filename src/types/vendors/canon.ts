export interface CanonVendorData {
  vendor: 'canon'

  pictureStyle?: {
    code: number
    name?: string
  }

  qualityMode?: {
    code: number
    name?: string
  }

  focusMode?: {
    code: number
    name?: string
  }

  afAreaMode?: {
    code: number
    name?: string
  }

  continuousDrive?: {
    code: number
    name?: string
  }

  flashMode?: {
    code: number
    name?: string
  }

  imageStabilization?: {
    code: number
    name?: string
  }

  lensType?: number
  lensModel?: string

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

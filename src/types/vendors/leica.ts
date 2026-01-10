export interface LeicaVendorData {
  vendor: 'leica'

  filmMode?: {
    code: number
    name?: string
  }

  whiteBalance?: {
    code: number
    name?: string
  }

  focusMode?: {
    code: number
    name?: string
  }

  imageQuality?: {
    code: number
    name?: string
  }

  lensModel?: string
  exposureMode?: string
  serialNumber?: string

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

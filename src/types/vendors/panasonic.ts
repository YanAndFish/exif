export interface PanasonicVendorData {
  vendor: 'panasonic'

  photoStyle?: {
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

  imageStabilization?: {
    code: number
    name?: string
  }

  macroMode?: {
    code: number
    name?: string
  }

  burstMode?: {
    code: number
    name?: string
  }

  contrastMode?: {
    code: number
    name?: string
  }

  noiseReduction?: {
    code: number
    name?: string
  }

  intelligentDRange?: {
    code: number
    name?: string
  }

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

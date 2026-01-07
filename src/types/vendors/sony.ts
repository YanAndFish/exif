export interface SonyVendorData {
  vendor: 'sony'

  creativeStyle?: {
    value: string
    name?: string
  }

  pictureEffect?: {
    code: number
    name?: string
  }

  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

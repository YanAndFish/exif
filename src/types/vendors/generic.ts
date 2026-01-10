export type GenericVendor
  = | 'olympus'
    | 'om'
    | 'hasselblad'
    | 'phaseone'
    | 'unknown'

export interface GenericVendorData {
  vendor: GenericVendor
  /** 解析后的 MakerNote 原始 tag（以 0x???? 为 key） */
  makerNoteTags?: Record<string, unknown>
}

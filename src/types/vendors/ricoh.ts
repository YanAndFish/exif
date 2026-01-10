export interface RicohVendorData {
  vendor: 'ricoh'
  /**
   * exifreader 当前内置支持的 Ricoh makerNotes（不保证覆盖全部）
   */
  makerNotes?: Record<string, unknown>
}

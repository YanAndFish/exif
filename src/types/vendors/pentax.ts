export interface PentaxVendorData {
  vendor: 'pentax'
  /**
   * exifreader 当前内置支持的 Pentax makerNotes（不保证覆盖全部）
   */
  makerNotes?: Record<string, unknown>
}

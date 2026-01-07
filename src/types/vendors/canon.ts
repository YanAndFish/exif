export interface CanonVendorData {
  vendor: 'canon'
  /**
   * exifreader 当前内置支持的 Canon makerNotes（不保证覆盖全部）
   * 这里直接透传结构，避免与 exifreader 版本强耦合
   */
  makerNotes?: Record<string, unknown>
}

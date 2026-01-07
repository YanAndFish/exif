import type { CanonVendorData } from './canon'
import type { FujiVendorData } from './fuji'
import type { GenericVendorData } from './generic'
import type { PentaxVendorData } from './pentax'
import type { SonyVendorData } from './sony'

export type VendorData
  = | FujiVendorData
    | SonyVendorData
    | CanonVendorData
    | PentaxVendorData
    | GenericVendorData

export * from './canon'
export * from './fuji'
export * from './generic'
export * from './pentax'
export * from './sony'

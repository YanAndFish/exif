import type { CanonVendorData } from './canon'
import type { FujiVendorData } from './fuji'
import type { GenericVendorData } from './generic'
import type { LeicaVendorData } from './leica'
import type { NikonVendorData } from './nikon'
import type { PanasonicVendorData } from './panasonic'
import type { PentaxVendorData } from './pentax'
import type { RicohVendorData } from './ricoh'
import type { SonyVendorData } from './sony'

export type VendorData
  = | FujiVendorData
    | SonyVendorData
    | CanonVendorData
    | NikonVendorData
    | PanasonicVendorData
    | LeicaVendorData
    | PentaxVendorData
    | RicohVendorData
    | GenericVendorData

export * from './canon'
export * from './fuji'
export * from './generic'
export * from './leica'
export * from './nikon'
export * from './panasonic'
export * from './pentax'
export * from './ricoh'
export * from './sony'

import type { ExpandedTags } from 'exifreader'
import type { CameraInfo, DateTimeInfo, ExposureInfo, FocusInfo, GPSInfo, ImageInfo } from './exif'
import type { VendorData } from './vendors'

export interface ExifResult {
  camera: CameraInfo
  exposure: ExposureInfo
  datetime: DateTimeInfo
  image: ImageInfo
  gps?: GPSInfo
  focus?: FocusInfo
  vendor?: VendorData
  /** exifreader 的 expanded 原始输出（便于调试/二次开发） */
  raw: ExpandedTags
}

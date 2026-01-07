export interface CameraInfo {
  make?: string
  model?: string
  serialNumber?: string
  lensMake?: string
  lensModel?: string
}

export interface ShutterSpeedInfo {
  /** 秒 */
  seconds?: number
  /** 例如 "1/200" */
  display?: string
  sourceTag?: string
}

export interface ApertureInfo {
  /** F 值（如 2.8） */
  fNumber?: number
  /** 例如 "f/2.8" */
  display?: string
  sourceTag?: string
}

export interface ExposureInfo {
  shutterSpeed?: ShutterSpeedInfo
  aperture?: ApertureInfo
  iso?: number
  exposureCompensationEV?: number
  exposureProgram?: string
  exposureMode?: string
  meteringMode?: string
  flash?: string
  focalLengthMm?: number
  focalLength35mmEq?: number
}

export interface DateTimeInfo {
  dateTime?: string
  dateTimeOriginal?: string
  dateTimeDigitized?: string
  offsetTime?: string
  offsetTimeOriginal?: string
  offsetTimeDigitized?: string
}

export interface ImageInfo {
  fileType?: string
  width?: number
  height?: number
  orientation?: string
  colorSpace?: string
}

export interface GPSInfo {
  latitude?: number
  longitude?: number
  altitude?: number
}

export interface FocusLocation {
  x: number
  y: number
}

export interface FocusArea {
  x?: number
  y?: number
  /** 圆形区域的直径 */
  diameter?: number
  /** 矩形区域的宽/高 */
  width?: number
  height?: number
}

export interface FocusInfo {
  /** 被摄体距离，米（分母为 0 时可能为 null） */
  subjectDistanceM?: number | null
  subjectLocation?: FocusLocation
  subjectArea?: FocusArea
  /** 厂商特定对焦点（通常为像素坐标） */
  focusPoint?: (FocusLocation & { source?: string })
}

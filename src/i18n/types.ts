export type Locale = 'en' | 'zh-CN'

export interface TranslationStrings {
  // Exposure Program
  exposureProgram: {
    'Not defined': string
    'Manual': string
    'Normal program': string
    'Aperture priority': string
    'Shutter priority': string
    'Creative program': string
    'Action program': string
    'Portrait mode': string
    'Landscape mode': string
  }

  // Exposure Mode
  exposureMode: {
    'Auto exposure': string
    'Manual exposure': string
    'Auto bracket': string
  }

  // Metering Mode
  meteringMode: {
    'Unknown': string
    'Average': string
    'Center-weighted average': string
    'Spot': string
    'Multi-spot': string
    'Pattern': string
    'Partial': string
    'Other': string
  }

  // White Balance
  whiteBalance: {
    'Auto': string
    'Manual': string
    'Auto white balance': string
    'Manual white balance': string
  }

  // Light Source
  lightSource: {
    'Unknown': string
    'Daylight': string
    'Fluorescent': string
    'Tungsten': string
    'Flash': string
    'Fine weather': string
    'Cloudy weather': string
    'Shade': string
    'Daylight fluorescent': string
    'Day white fluorescent': string
    'Cool white fluorescent': string
    'White fluorescent': string
    'Warm white fluorescent': string
    'Standard light A': string
    'Standard light B': string
    'Standard light C': string
    'D55': string
    'D65': string
    'D75': string
    'D50': string
    'ISO studio tungsten': string
    'Other': string
  }

  // Scene Capture Type
  sceneCaptureType: {
    'Standard': string
    'Landscape': string
    'Portrait': string
    'Night scene': string
  }

  // Scene Type
  sceneType: {
    'Directly photographed': string
    'A directly photographed image': string
  }

  // Sensitivity Type
  sensitivityType: {
    'Unknown': string
    'Standard Output Sensitivity': string
    'Recommended Exposure Index': string
    'ISO Speed': string
    'Standard Output Sensitivity and Recommended Exposure Index': string
    'Standard Output Sensitivity and ISO Speed': string
    'Recommended Exposure Index and ISO Speed': string
    'Standard Output Sensitivity, Recommended Exposure Index and ISO Speed': string
  }

  // Contrast / Saturation / Sharpness
  contrast: {
    Normal: string
    Low: string
    High: string
  }

  saturation: {
    Normal: string
    Low: string
    High: string
  }

  sharpness: {
    Normal: string
    Soft: string
    Hard: string
  }

  // Flash
  flash: {
    'Flash did not fire': string
    'Flash fired': string
    'Strobe return light not detected': string
    'Strobe return light detected': string
    'Flash fired, compulsory flash mode': string
    'Flash fired, compulsory flash mode, return light not detected': string
    'Flash fired, compulsory flash mode, return light detected': string
    'Flash did not fire, compulsory flash mode': string
    'Flash did not fire, auto mode': string
    'Flash fired, auto mode': string
    'Flash fired, auto mode, return light not detected': string
    'Flash fired, auto mode, return light detected': string
    'No flash function': string
    'Flash fired, red-eye reduction mode': string
    'Flash fired, red-eye reduction mode, return light not detected': string
    'Flash fired, red-eye reduction mode, return light detected': string
    'Flash fired, compulsory flash mode, red-eye reduction mode': string
    'Flash fired, compulsory flash mode, red-eye reduction mode, return light not detected': string
    'Flash fired, compulsory flash mode, red-eye reduction mode, return light detected': string
    'Flash fired, auto mode, red-eye reduction mode': string
    'Flash fired, auto mode, return light not detected, red-eye reduction mode': string
    'Flash fired, auto mode, return light detected, red-eye reduction mode': string
  }

  // Orientation
  orientation: {
    'top-left': string
    'top-right': string
    'bottom-right': string
    'bottom-left': string
    'left-top': string
    'right-top': string
    'right-bottom': string
    'left-bottom': string
  }

  // Fuji Film Simulation
  fujiFilmSimulation: {
    'F0/Standard (Provia)': string
    'F1/Studio Portrait': string
    'F1a/Studio Portrait Enhanced Saturation': string
    'F1b/Studio Portrait Smooth Skin Tone (Astia)': string
    'F1c/Studio Portrait Increased Sharpness': string
    'F2/Fujichrome (Velvia)': string
    'F3/Studio Portrait Ex': string
    'F4/Velvia': string
    'Pro Neg. Std': string
    'Pro Neg. Hi': string
    'Classic Chrome': string
    'Eterna': string
    'Classic Negative': string
    'Bleach Bypass': string
    'Nostalgic Neg': string
    'Reala ACE': string
  }

  // Fuji Dynamic Range
  fujiDynamicRange: {
    Standard: string
    Wide: string
  }

  // Fuji Dynamic Range Setting
  fujiDynamicRangeSetting: {
    'Auto': string
    'Manual': string
    'Standard (100%)': string
    'Wide1 (230%)': string
    'Wide2 (400%)': string
    'Film Simulation': string
  }

  // Fuji Focus Mode
  fujiFocusMode: {
    Auto: string
    Manual: string
    Movie: string
  }

  // Fuji AF Mode
  fujiAfMode: {
    'No': string
    'Single Point': string
    'Zone': string
    'Wide/Tracking': string
  }

  // Sony Creative Style
  sonyCreativeStyle: {
    'None': string
    'Adobe RGB': string
    'Real': string
    'Standard': string
    'Vivid': string
    'Portrait': string
    'Landscape': string
    'Sunset': string
    'Night View/Portrait': string
    'B&W': string
    'Neutral': string
    'Clear': string
    'Deep': string
    'Light': string
    'Autumn Leaves': string
    'Sepia': string
    'Vivid 2': string
    'FL': string
    'IN': string
    'SH': string
  }

  // Sony Picture Effect
  sonyPictureEffect: {
    'Off': string
    'Toy Camera': string
    'Pop Color': string
    'Posterization': string
    'Posterization B/W': string
    'Retro Photo': string
    'Soft High Key': string
    'Partial Color (red)': string
    'Partial Color (green)': string
    'Partial Color (blue)': string
    'Partial Color (yellow)': string
    'High Contrast Monochrome': string
    'Toy Camera (normal)': string
    'Toy Camera (cool)': string
    'Toy Camera (warm)': string
    'Toy Camera (green)': string
    'Toy Camera (magenta)': string
    'Soft Focus (low)': string
    'Soft Focus': string
    'Soft Focus (high)': string
    'Miniature (auto)': string
    'Miniature (top)': string
    'Miniature (middle horizontal)': string
    'Miniature (bottom)': string
    'Miniature (left)': string
    'Miniature (middle vertical)': string
    'Miniature (right)': string
    'HDR Painting (low)': string
    'HDR Painting': string
    'HDR Painting (high)': string
    'Rich-tone Monochrome': string
    'Water Color': string
    'Water Color 2': string
    'Illustration (low)': string
    'Illustration': string
    'Illustration (high)': string
  }

  // Canon Picture Style
  canonPictureStyle: {
    'None': string
    'Standard': string
    'Portrait': string
    'High Saturation': string
    'Adobe RGB': string
    'Low Saturation': string
    'CM Set 1': string
    'CM Set 2': string
    'User Defined 1': string
    'User Defined 2': string
    'User Defined 3': string
    'PC 1': string
    'PC 2': string
    'PC 3': string
    'Landscape': string
    'Neutral': string
    'Faithful': string
    'Monochrome': string
    'Auto': string
    'Fine Detail': string
  }

  // Canon Focus Mode
  canonFocusMode: {
    'One-Shot AF': string
    'AI Servo AF': string
    'AI Focus AF': string
    'Manual Focus': string
    'Single': string
    'Continuous': string
    'Pan Focus': string
    'AF + MF': string
    'Movie Snap Focus': string
    'Movie Servo AF': string
  }

  // Canon Quality Mode
  canonQualityMode: {
    'Economy': string
    'Normal': string
    'Fine': string
    'RAW': string
    'Superfine': string
    'CRAW': string
    'Normal Movie': string
    'Movie (2)': string
  }

  // Canon AF Area Mode
  canonAfAreaMode: {
    'Off (Manual Focus)': string
    'AF Point Expansion (surround)': string
    'Single-point AF': string
    'Auto': string
    'Face Detect AF': string
    'Face + Tracking': string
    'Zone AF': string
    'AF Point Expansion (4 point)': string
    'Spot AF': string
    'AF Point Expansion (8 point)': string
    'Flexizone Multi (49 point)': string
    'Flexizone Multi (9 point)': string
    'Flexizone Single': string
    'Large Zone AF': string
  }

  // Canon Continuous Drive
  canonContinuousDrive: {
    'Single': string
    'Continuous': string
    'Movie': string
    'Continuous, Speed Priority': string
    'Continuous, Low': string
    'Continuous, High': string
    'Silent Single': string
    'Single, Silent': string
    'Continuous, Silent': string
  }

  // Canon Flash Mode
  canonFlashMode: {
    'Off': string
    'Auto': string
    'On': string
    'Red-eye reduction': string
    'Slow-sync': string
    'Red-eye reduction (Auto)': string
    'Red-eye reduction (On)': string
    'External flash': string
  }

  // Canon Image Stabilization
  canonImageStabilization: {
    'Off': string
    'On': string
    'Shoot Only': string
    'Panning': string
    'Dynamic': string
    'Off (2)': string
    'On (2)': string
    'Shoot Only (2)': string
    'Panning (2)': string
    'Dynamic (2)': string
  }

  // Nikon Picture Control
  nikonPictureControl: {
    'Standard': string
    'Neutral': string
    'Vivid': string
    'Monochrome': string
    'Portrait': string
    'Landscape': string
    'Flat': string
    'Auto': string
    'N-Log (Custom)': string
    'N-Log (Color)': string
  }

  // Nikon Active D-Lighting
  nikonActiveDLighting: {
    'Off': string
    'Low': string
    'Normal': string
    'High': string
    'Extra High': string
    'Extra High 1': string
    'Extra High 2': string
    'Extra High 3': string
    'Extra High 4': string
    'Auto': string
  }

  // Nikon Vignette Control
  nikonVignetteControl: {
    Off: string
    Low: string
    Normal: string
    High: string
  }

  // Nikon AF Area Mode
  nikonAfAreaMode: {
    'Single Area': string
    'Dynamic Area': string
    'Dynamic Area (closest subject)': string
    'Group Dynamic': string
    'Dynamic Area (9 points)': string
    'Dynamic Area (21 points)': string
    'Dynamic Area (51 points)': string
    'Dynamic Area (51 points, 3D-tracking)': string
    'Auto-area': string
    'Dynamic Area (3D-tracking)': string
    'Single Area (wide)': string
    'Dynamic Area (wide)': string
    'Dynamic Area (wide, 3D-tracking)': string
    'Group-area AF': string
    'Dynamic Area (25 points)': string
    'Dynamic Area (72 points)': string
    'Group-area AF (HL)': string
    'Group-area AF (VL)': string
    'Dynamic Area (153 points)': string
    'Single': string
    'Auto (9 points)': string
    'Subject Tracking (9 points)': string
    'Auto (21 points)': string
    'Subject Tracking (21 points)': string
    'Auto (51 points)': string
    'Subject Tracking (51 points)': string
    '3D-tracking': string
    'Auto': string
    'Pinpoint': string
    'Wide (S)': string
    'Wide (L)': string
    'Subject Tracking': string
  }

  // Nikon VR Mode
  nikonVrMode: {
    'Off': string
    'On (Normal)': string
    'On (Active)': string
    'On (Sport)': string
  }

  // Nikon High ISO Noise Reduction
  nikonHighIsoNoiseReduction: {
    'Off': string
    'Minimal': string
    'Low': string
    'Medium Low': string
    'Normal': string
    'Medium High': string
    'High': string
  }

  // Panasonic Photo Style
  panasonicPhotoStyle: {
    'Standard': string
    'Vivid': string
    'Natural': string
    'Monochrome': string
    'Scenery': string
    'Portrait': string
    'Custom': string
    'Cinelike D': string
    'Cinelike V': string
    'L.Monochrome': string
    'Like709': string
    'V-Log': string
    'L.Monochrome D': string
    'Hybrid Log Gamma': string
    'V-Log L': string
    'Cinelike D2': string
    'Cinelike V2': string
    'Like2100 (HLG)': string
    'Like709 Rec': string
    'Film-like 1': string
    'Film-like 2': string
    'Film-like 3': string
    'Real Black and White': string
    'Leica Monochrome': string
  }

  // Panasonic Focus Mode
  panasonicFocusMode: {
    'Auto': string
    'Manual': string
    'Auto, Focus button': string
    'Auto, Continuous': string
    'AF-S': string
    'AF-C': string
    'AF-F': string
  }

  // Panasonic AF Area Mode
  panasonicAfAreaMode: {
    '1-area': string
    '1-area (high speed)': string
    'Auto': string
    'Face Recognition Auto': string
    'Tracking': string
    'Pinpoint': string
    '1-area (expanded)': string
    'Zone': string
    'Wide/Tracking': string
    'Multi': string
    'Full': string
    'Custom Multi': string
    'Human Detection': string
    'Animal Detection': string
    'Auto Detect': string
    'Zone (horizontal)': string
    'Zone (vertical)': string
    '1-area+': string
    'Tracking+': string
  }

  // Panasonic Image Stabilization
  panasonicImageStabilization: {
    'On, Mode 1': string
    'Off': string
    'On, Mode 2': string
    'Panning': string
    'On, Mode 3': string
  }

  // Panasonic Macro Mode
  panasonicMacroMode: {
    'On': string
    'Off': string
    'Tele-Macro': string
    'Macro Zoom': string
  }

  // Panasonic Burst Mode
  panasonicBurstMode: {
    Off: string
    On: string
    Infinite: string
    Unlimited: string
  }

  // Panasonic Contrast Mode
  panasonicContrastMode: {
    'Normal': string
    'Low': string
    'High': string
    'Medium Low': string
    'Medium High': string
  }

  // Panasonic Noise Reduction
  panasonicNoiseReduction: {
    'Standard': string
    'Low (-1)': string
    'High (+1)': string
    'Lowest (-2)': string
    'Highest (+2)': string
  }

  // Panasonic Intelligent D-Range (iDynamic)
  panasonicIntelligentDRange: {
    Off: string
    Low: string
    Standard: string
    High: string
    Auto: string
  }

  // Leica Film Mode
  leicaFilmMode: {
    'Standard': string
    'Vivid': string
    'Natural': string
    'Monochrome': string
    'Monochrome HC': string
    'B&W Natural': string
    'B&W High Contrast': string
    'Leica Vivid': string
    'Sepia': string
    'Blue': string
    'STD': string
    'VIV': string
    'NAT': string
    'BW': string
    'BWN': string
    'SEP': string
  }

  // Leica White Balance
  leicaWhiteBalance: {
    'Auto': string
    'Daylight': string
    'Fluorescent': string
    'Tungsten': string
    'Flash': string
    'Cloudy': string
    'Shade': string
    'Color Temperature': string
    'Custom 1': string
    'Custom 2': string
  }

  // Leica Focus Mode
  leicaFocusMode: {
    'Manual Focus': string
    'AFs (Single)': string
    'AFc (Continuous)': string
  }

  // Leica Image Quality
  leicaImageQuality: {
    'Fine': string
    'Basic': string
    'DNG': string
    'DNG + JPEG Fine': string
    'DNG + JPEG Basic': string
  }
}

export type TranslationCategory = keyof TranslationStrings

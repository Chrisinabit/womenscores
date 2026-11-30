# Generates raster favicons (multiples of 48px) + a root favicon.ico
# from the same design as public/favicon.svg.
# Run: powershell -ExecutionPolicy Bypass -File scripts/generate-favicons.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'public'

function Add-RoundRect($gp, [single]$x, [single]$y, [single]$w, [single]$h, [single]$rad) {
  $d = $rad * 2
  $gp.AddArc($x, $y, $d, $d, 180, 90)
  $gp.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $gp.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $gp.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $gp.CloseFigure()
}

function New-IconPng([int]$size, [string]$file) {
  $k = $size / 64.0
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  # Bitmap.SetResolution keeps GDI+ from scaling text by DPI
  $bmp.SetResolution(96, 96)

  # background plate: #06291f, rx 14 (of 64)
  $bg = New-Object System.Drawing.Drawing2D.GraphicsPath
  Add-RoundRect $bg 0 0 ([single]$size) ([single]$size) ([single](14 * $k))
  $bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#06291f'))
  $g.FillPath($bgBrush, $bg)

  # inset border: #fcd34d at 80%, 2px, rx 12
  $border = New-Object System.Drawing.Drawing2D.GraphicsPath
  $inset = [single](2 * $k)
  Add-RoundRect $border $inset $inset ([single]($size - 2 * $inset)) ([single]($size - 2 * $inset)) ([single](12 * $k))
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(204, 252, 211, 77), [single](2 * $k))
  $g.DrawPath($pen, $border)

  # wordmark: WLS, Arial ExtraBold ~20px (of 64), amber
  $font = New-Object System.Drawing.Font('Arial', [single](20 * $k), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $fmt.FormatFlags = [System.Drawing.StringFormatFlags]::NoClip
  $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#fcd34d'))
  $rect = New-Object System.Drawing.RectangleF(0, [single](1 * $k), [single]$size, [single]$size)
  $g.DrawString('WLS', $font, $textBrush, $rect, $fmt)

  $g.Dispose()
  $bmp.Save((Join-Path $outDir $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output ("wrote public/{0} ({1}x{1})" -f $file, $size)
}

foreach ($s in @(48, 96, 144, 192)) {
  New-IconPng $s ("favicon-{0}x{0}.png" -f $s)
}
New-IconPng 180 'apple-touch-icon.png'

# favicon.ico — ICO container holding 48/96/192 PNGs (supported by all crawlers)
$sizes = @(48, 96, 192)
$blobs = @()
foreach ($s in $sizes) { $blobs += , ([System.IO.File]::ReadAllBytes((Join-Path $outDir ("favicon-{0}x{0}.png" -f $s)))) }

$icoPath = Join-Path $outDir 'favicon.ico'
$fs = [System.IO.File]::Open($icoPath, [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($fs)
$bw.Write([uint16]0)
$bw.Write([uint16]1)
$bw.Write([uint16]$sizes.Count)

$offset = 6 + (16 * $sizes.Count)
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $s = $sizes[$i]
  $bw.Write([byte]$s)
  $bw.Write([byte]$s)
  $bw.Write([byte]0)
  $bw.Write([byte]0)
  $bw.Write([uint16]1)
  $bw.Write([uint16]32)
  $bw.Write([uint32]$blobs[$i].Length)
  $bw.Write([uint32]$offset)
  $offset += $blobs[$i].Length
}
foreach ($b in $blobs) { $bw.Write($b) }
$bw.Flush()
$bw.Close()
Write-Output ("wrote public/favicon.ico ({0} bytes)" -f (Get-Item $icoPath).Length)

# Re-encode a PNG screenshot as a JPEG under the 256 KiB screenshot cap.
# Windows ships System.Drawing, so this needs no ImageMagick or ffmpeg.
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Quality = 85
)
Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Image]::FromFile((Resolve-Path $In))
try {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $params = New-Object System.Drawing.Imaging.EncoderParameters 1
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
  $full = [System.IO.Path]::GetFullPath($Out)
  $img.Save($full, $codec, $params)
  $bytes = (Get-Item $full).Length
  Write-Output "$Out $bytes bytes (quality $Quality)"
} finally {
  $img.Dispose()
}

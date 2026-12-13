# Genera las caras publicables (cabeza recortada, sin fondo) en img/caras/.
# Lee las fotos privadas de Personajes/ (excluida de Git) y NUNCA las modifica.
# Uso (PowerShell):  powershell -ExecutionPolicy Bypass -File tools\crop-faces.ps1
# Recorte: x, y, w, h sobre una vista de 160 x 160 con la foto centrada (mismo sistema que la v0.5.0).
param([string]$Out = "img\caras", [string]$Tmp = "$env:TEMP\legacy-caras")
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
New-Item -ItemType Directory -Force $Out, $Tmp | Out-Null

# id de cara => foto, x, y, w, h
$faces = [ordered]@{
  'nacho'='Nachoo|68|75|71|99'; 'nacho_laugh'='Naccho|74|69|70|104'; 'nacho_alt'='Nachoooo|75|68|72|109'; 'nacho_win'='Nacho|70|70|69|98'
  'mich'='Miich |75|65|84|102'; 'mich_laugh'='Michhi|75|61|56|71'; 'mich_alt'='Michhh|70|48|53|69'; 'mich_win'='Michelle|81|58|79|99'
  'anais'='Anaiis|72|59|59|87'; 'anais_laugh'='Anais|77|65|91|125'; 'anais_alt'='anasiss|74|60|75|99'; 'anais_win'='Anaiss|80|62|60|93'
  'wessel'='Wessel|92|73|87|130'; 'wessel_laugh'='Wesss|74|52|67|92'; 'wessel_alt'='Wessell|85|23|21|35'; 'wessel_win'='Weeesel|79|28|21|33'
  'paul'='Paul|77|67|73|98'; 'paul_laugh'='Paul sin barba|73|69|87|121'; 'paul_alt'='Paulrock|89|65|76|108'; 'paul_win'='Paul roquero|71|52|63|82'
  'anastasia'='Anastasia|75|60|66|89'; 'anastasia_laugh'='Anast|90|62|70|94'; 'anastasia_alt'='Anas|80|54|102|108'; 'anastasia_win'='anastasia violi|79|34|35|54'
  'luuk'='Luuuks|81|73|84|103'; 'luuk_laugh'='Luuk|84|54|64|78'; 'luuk_alt'='Luuks|86|56|84|106'; 'luuk_win'='Luukkk|78|44|55|76'
  'emma'='Emma|75|37|39|47'; 'emma_laugh'='Dina|75|39|38|33'; 'emma_alt'='Emma Dina|77|36|39|36'; 'emma_win'='Emmaaa|71|29|39|46'
  'vic'='Vic tio|80|76|78|101'
}

# La cabeza ocupa de y=0.08 a y=0.80 del lienzo de 256 px (como las caras de MATHERHAPERS).
$N = 256; $k = (0.72 * $N) / 150.0; $ox = ($N - 128 * $k) / 2; $oy = 0.08 * $N - 1 * $k
function P([double]$x, [double]$y) { New-Object System.Drawing.PointF ([single]($ox + $x * $k)), ([single]($oy + $y * $k)) }

foreach ($id in $faces.Keys) {
  $f, $x, $y, $w, $h = $faces[$id] -split '\|'
  $x = [double]$x; $y = [double]$y; $w = [double]$w; $h = [double]$h
  $img = [System.Drawing.Image]::FromFile((Join-Path $root "Personajes\$f.jpg"))
  # Respetar la orientación EXIF, igual que hace el navegador
  if ($img.PropertyIdList -contains 0x0112) {
    switch ([int]$img.GetPropertyItem(0x0112).Value[0]) {
      3 { $img.RotateFlip('Rotate180FlipNone') } 6 { $img.RotateFlip('Rotate90FlipNone') } 8 { $img.RotateFlip('Rotate270FlipNone') }
    }
  }
  $factor = [Math]::Max($img.Width, $img.Height) / 160.0
  $src = New-Object System.Drawing.RectangleF ([single]($img.Width / 2 + ($x - 80 - $w / 2) * $factor)), ([single]($img.Height / 2 + ($y - 80 - $h / 2) * $factor)), ([single]($w * $factor)), ([single]($h * $factor))
  $full = New-Object System.Drawing.Bitmap $N, $N
  $g = [System.Drawing.Graphics]::FromImage($full)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $dst = New-Object System.Drawing.RectangleF ([single]$ox), ([single]$oy), ([single](128 * $k)), ([single](152 * $k))
  $g.DrawImage($img, $dst, $src, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose(); $img.Dispose()
  # Contorno de cabeza recortable con borde suavizado
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddBezier((P 64 1), (P 154 1), (P 132 147), (P 64 151))
  $path.AddBezier((P 64 151), (P -4 147), (P -26 1), (P 64 1))
  $outBmp = New-Object System.Drawing.Bitmap $N, $N
  $g = [System.Drawing.Graphics]::FromImage($outBmp)
  $g.SmoothingMode = 'AntiAlias'
  $brush = New-Object System.Drawing.TextureBrush $full
  $g.FillPath($brush, $path)
  $g.Dispose(); $brush.Dispose(); $full.Dispose()
  $png = Join-Path $Tmp "$id.png"
  $outBmp.Save($png, [System.Drawing.Imaging.ImageFormat]::Png); $outBmp.Dispose()
  & ffmpeg -hide_banner -loglevel error -y -i $png -c:v libwebp -quality 88 -pix_fmt yuva420p (Join-Path $Out "$id.webp")
  Write-Output "ok $id"
}

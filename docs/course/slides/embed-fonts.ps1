# Embeds the deck's TrueType fonts (Geist family) via PowerPoint, so machines without Geist render it correctly.
# Run after every build: python-pptx cannot embed fonts.  Usage: .\embed-fonts.ps1 ..\slides-catalog.pptx
param([Parameter(Mandatory)][string]$Deck)
$src = (Resolve-Path $Deck).Path
$tmp = Join-Path $env:TEMP ("embed-" + [IO.Path]::GetFileName($src))
$app = New-Object -ComObject PowerPoint.Application
try {
    $pres = $app.Presentations.Open($src, $true, $false, $false)  # read-only, no window
    $pres.SaveAs($tmp, 24, -1)  # ppSaveAsOpenXMLPresentation, EmbedTrueTypeFonts
    $pres.Close()
} finally {
    if ($app.Presentations.Count -eq 0) { $app.Quit() }  # never close a PowerPoint the user already has open
    [Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
Move-Item $tmp $src -Force
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($src)
$n = @($zip.Entries | Where-Object { $_.FullName -like 'ppt/fonts/*' }).Count
$zip.Dispose()
if ($n -eq 0) { throw "No fonts embedded in $src" }
"$src : $n font files embedded"

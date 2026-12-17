# Downloads the product pictures used in your import CSV files to THIS computer and packs them into zips
# for Admin -> Settings -> Import -> "Upload pictures as a .zip".
# Use it when the old website blocks servers (HTTP 403) but the pictures open fine in your browser.
#
# How to run (PowerShell):
#   cd C:\Users\Gaurav\Downloads\pictures-job
#   powershell -ExecutionPolicy Bypass -File .\download-pictures.ps1
# Put the CSV files you have ALREADY IMPORTED (e.g. 01_EU_Groceries.csv, 02_..., 03_...) in the same folder.
# Running it again only downloads what is still missing.

param(
  [string]$CsvFolder = ".",
  [string]$Site = "yamunadesistore.com",
  [int]$ZipMB = 60
)

$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = (Resolve-Path $CsvFolder).Path
$out  = Join-Path $root "pictures"
$zips = Join-Path $root "zips"
New-Item -ItemType Directory -Force -Path $out, $zips | Out-Null

# 1) all picture links of the site in the CSV files
$siteRe = [regex]::Escape($Site)
$pattern = "https?://(?:www\.)?$siteRe/wp-content/uploads/[^`",\s<>]+?\.(?:jpe?g|png|webp|gif|avif)"
$csvs = Get-ChildItem -Path $root -Filter *.csv
if (-not $csvs) { Write-Host "No .csv files in $root" -ForegroundColor Red; exit 1 }
$urls = @{}
foreach ($f in $csvs) {
  $text = [IO.File]::ReadAllText($f.FullName)
  foreach ($m in [regex]::Matches($text, $pattern, "IgnoreCase")) { $urls[$m.Value] = 1 }
  Write-Host ("{0}: {1} links so far" -f $f.Name, $urls.Count)
}
Write-Host ("Pictures to get: {0}" -f $urls.Count) -ForegroundColor Cyan

# 2) download (skips files already on disk)
$ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
$i = 0; $ok = 0; $bad = 0; $failed = @()
foreach ($u in $urls.Keys) {
  $i++
  $rel = ($u -split "/wp-content/uploads/", 2)[1]
  $dest = Join-Path $out ($rel -replace "/", "\")
  if (Test-Path $dest) { $ok++; continue }
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  $done = $false
  for ($try = 1; $try -le 3 -and -not $done; $try++) {
    try {
      Invoke-WebRequest -Uri $u -OutFile $dest -UserAgent $ua -TimeoutSec 60 -UseBasicParsing -Headers @{ Accept = "image/avif,image/webp,image/*,*/*;q=0.8"; Referer = "https://$Site/" }
      $done = $true; $ok++
    } catch { Start-Sleep -Seconds (2 * $try) }
  }
  if (-not $done) { $bad++; $failed += $u; if (Test-Path $dest) { Remove-Item $dest -Force } }
  if ($i % 25 -eq 0) { Write-Host ("{0}/{1}  ok {2}  failed {3}" -f $i, $urls.Count, $ok, $bad) }
}
if ($failed.Count) { $failed | Set-Content (Join-Path $root "failed-pictures.txt") }
Write-Host ("Downloaded: {0}   Failed: {1}" -f $ok, $bad) -ForegroundColor Green

# 3) zips of about $ZipMB MB, keeping the folder path (2025/01/abc.jpg) so the store can match them
Get-ChildItem $zips -Filter *.zip | Remove-Item -Force
$files = Get-ChildItem -Path $out -Recurse -File
$n = 1; $size = 0; $zip = $null
foreach ($f in $files) {
  if ($zip -eq $null -or $size -ge ($ZipMB * 1MB)) {
    if ($zip) { $zip.Dispose() }
    $path = Join-Path $zips ("pictures-{0:D2}.zip" -f $n); $n++; $size = 0
    $zip = [IO.Compression.ZipFile]::Open($path, "Create")
  }
  $entry = $f.FullName.Substring($out.Length + 1) -replace "\\", "/"
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $entry, "Optimal") | Out-Null
  $size += $f.Length
}
if ($zip) { $zip.Dispose() }
Write-Host ""
Write-Host ("Done. Upload these one by one in Admin -> Settings -> Import -> 'Upload pictures as a .zip':") -ForegroundColor Cyan
Get-ChildItem $zips -Filter *.zip | ForEach-Object { Write-Host ("  {0}  ({1:N0} MB)" -f $_.FullName, ($_.Length / 1MB)) }

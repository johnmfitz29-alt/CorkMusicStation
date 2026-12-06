# Makes print/card.pdf from print/card.html, using Microsoft Edge with no window.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File print\make-card.ps1
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$page = (Resolve-Path (Join-Path $here "card.html")).Path
$pdf = Join-Path $here "card.pdf"
$url = "file:///" + ($page -replace "\\", "/")
& $edge --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files "--print-to-pdf=$pdf" $url | Out-Null
Start-Sleep -Seconds 2
if (Test-Path $pdf) { "Made $pdf" } else { "The PDF was not made." }

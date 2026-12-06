# Makes the printed card and every guide as PDFs, using Microsoft Edge with no window.
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File print\make-pdfs.ps1
# The guide pages are made first by:  node print\guides\build.mjs
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $here "pdf"
New-Item -ItemType Directory -Force $out | Out-Null
$names = [ordered]@{
  "card.html" = "Printed card.pdf"
  "guides\0-desktop-icons.html" = "0 Setting up the desktop icons.pdf"
  "guides\1-add-gig-poster.html" = "1 Add Gig Poster.pdf"
  "guides\2-add-photos.html" = "2 Add Photos.pdf"
  "guides\3-change-schedule.html" = "3 Change Schedule.pdf"
  "guides\4-home-page-photos.html" = "4 Home Page Photos.pdf"
  "guides\5-links.html" = "5 Links.pdf"
  "guides\6-undo.html" = "6 Undo.pdf"
}
foreach ($source in $names.Keys) {
  $page = (Resolve-Path (Join-Path $here $source)).Path
  $pdf = Join-Path $out $names[$source]
  $url = "file:///" + ($page -replace "\\", "/")
  & $edge --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files "--print-to-pdf=$pdf" $url 2>$null | Out-Null
  if (Test-Path $pdf) { "Made $($names[$source])" } else { "Not made: $($names[$source])" }
}

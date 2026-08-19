# clone-app.ps1 — ดึงโค้ด app จาก GitHub ลงโฟลเดอร์นี้
$Root = "D:\FujiDoc-TH-System"
Set-Location $Root
if (Test-Path "$Root\app\.git") {
  Write-Host "app already a git repo — pull instead"
  Set-Location "$Root\app"; git pull
} else {
  # sparse: ทั้ง repo แล้วชี้ไปที่ app หรือ clone ทั้ง repo ข้างใน _repo
  if (-not (Test-Path "$Root\_repo")) {
    git clone [github.com](https://github.com/Kosid-BTC/fujidoc-th.git) "$Root\_repo"
  }
  if (Test-Path "$Root\_repo\app") {
    Copy-Item -Path "$Root\_repo\app\*" -Destination "$Root\app" -Recurse -Force
    if (Test-Path "$Root\_repo\db") {
      Copy-Item -Path "$Root\_repo\db\*" -Destination "$Root\db" -Recurse -Force
    }
    if (Test-Path "$Root\_repo\docs") {
      Copy-Item -Path "$Root\_repo\docs\*" -Destination "$Root\docs" -Recurse -Force
    }
    if (Test-Path "$Root\_repo\design") {
      Copy-Item -Path "$Root\_repo\design\*" -Destination "$Root\design" -Recurse -Force
    }
  }
  Write-Host "Done. Review $Root\app and $Root\docs"
}

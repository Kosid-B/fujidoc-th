$Root = "D:\FujiDoc-TH-System"
Start-Process explorer.exe $Root
if (Get-Command code -ErrorAction SilentlyContinue) {
  code $Root
}

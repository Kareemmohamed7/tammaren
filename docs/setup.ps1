# ============================================================
#  تمرّن — سكربت تشغيل محلي (Windows / PowerShell)
#  السكربت مقروء بالكامل: كل خطوة مكتوبة قبل تنفيذها.
#  التشغيل:  powershell -ExecutionPolicy Bypass -File docs\setup.ps1
#  ملاحظة: مش بيثبّت أي حاجة ومش بيغيّر أي إعداد في الويندوز.
# ============================================================

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

Write-Host "== تمرّن ==" -ForegroundColor Cyan

# 1) التأكد إن .NET 8 موجود
Write-Host "[1/4] التأكد من .NET SDK..."
$dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
if (-not $dotnet) {
  Write-Host "  .NET غير مثبّت. نزّله من https://dotnet.microsoft.com/download/dotnet/8.0 ثم أعد تشغيل السكربت." -ForegroundColor Yellow
  exit 1
}
$ver = (dotnet --version)
Write-Host "  النسخة: $ver"

# 2) استرجاع الحزم
Write-Host "[2/4] استرجاع حزم المشروع..."
Push-Location (Join-Path $root 'backend\Tammaren.Api')
dotnet restore | Out-Host

# 3) بناء المشروع
Write-Host "[3/4] بناء الـAPI..."
dotnet build --nologo | Out-Host

# 4) تشغيل الـAPI
Write-Host "[4/4] تشغيل الـAPI على http://localhost:5080"
Write-Host "  Swagger: http://localhost:5080/swagger"
Write-Host "  للإيقاف: Ctrl + C"
Write-Host ""
Write-Host "  بعد ما يشتغل، افتح frontend\dist\config.js وغيّر:" -ForegroundColor Cyan
Write-Host "    apiMode: 'mock'   ->   apiMode: 'http'"
Write-Host "    apiBaseUrl: 'http://localhost:5080'"
Write-Host "  وبعدها افتح frontend\dist\index.html"
Write-Host ""
dotnet run --urls "http://localhost:5080"
Pop-Location

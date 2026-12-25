param(
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$ProjectDir = 'D:\pocket_photo_album'
$Port = 5173
$LocalUrl = "http://127.0.0.1:$Port/"

function Test-ServerReady {
    try {
        $resp = Invoke-WebRequest -Uri $LocalUrl -UseBasicParsing -TimeoutSec 2
        return ($resp.StatusCode -eq 200)
    } catch {
        return $false
    }
}

Write-Host ''
Write-Host '============================================' -ForegroundColor Magenta
Write-Host '  我们的日常纪念册' -ForegroundColor Magenta
Write-Host '============================================' -ForegroundColor Magenta
Write-Host ''

if (-not (Test-ServerReady)) {
    Write-Host '正在打开照片本，请稍候...' -ForegroundColor Cyan
    Start-Process -FilePath 'cmd.exe' `
        -ArgumentList "/c cd /d `"$ProjectDir`" && npm.cmd run dev -- --port $Port" `
        -WindowStyle Minimized | Out-Null

    $ready = $false
    for ($i = 0; $i -lt 40; $i++) {
        Start-Sleep -Milliseconds 500
        if (Test-ServerReady) {
            $ready = $true
            break
        }
    }

    if (-not $ready) {
        Write-Host '[错误] 打开超时，请检查端口 5173 是否被占用。' -ForegroundColor Red
        exit 1
    }
}

Write-Host '已打开！只需两步：' -ForegroundColor Yellow
Write-Host '  1. 在网页里添加照片和写背面记录；'
Write-Host '  2. 弄好后点右上角「分享」→「一键发布给伴侣」就行！'
Write-Host ''

if (-not $NoBrowser) {
    Start-Process $LocalUrl
}

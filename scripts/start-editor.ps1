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
Write-Host '  我们的日常纪念册 · 本地编辑模式' -ForegroundColor Magenta
Write-Host '============================================' -ForegroundColor Magenta
Write-Host ''

if (-not (Test-ServerReady)) {
    Write-Host '[1/2] 正在启动本地编辑服务...' -ForegroundColor Cyan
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
        Write-Host '[错误] 本地服务启动超时，请检查 Node.js 或端口 5173 是否被占用。' -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host '[1/2] 本地编辑服务已在运行中。' -ForegroundColor Green
}

Write-Host "[2/2] 本地编辑地址：$LocalUrl" -ForegroundColor Green
Write-Host ''
Write-Host '使用步骤：' -ForegroundColor Yellow
Write-Host '  1. 在打开的网页里插入照片、写背面日记、切换手写字体；'
Write-Host '  2. 全部弄好后，点右上角「分享」→「导出公网发布包 default-album.json」；'
Write-Host '  3. 双击桌面「一键发布到公网」，等几秒钟伴侣打开网址就是最新成品！'
Write-Host ''

if (-not $NoBrowser) {
    Start-Process $LocalUrl
}

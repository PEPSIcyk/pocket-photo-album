param(
    [switch]$NoBrowser,
    [string]$PagesUrl = ''
)

$ErrorActionPreference = 'Stop'
$ProjectDir = 'D:\pocket_photo_album'
$PresetTarget = Join-Path $ProjectDir 'public\default-album.json'
$DownloadsDir = Join-Path $env:USERPROFILE 'Downloads'
$TempGhPages = Join-Path $ProjectDir '.tmp-gh-pages'

Set-Location $ProjectDir

Write-Host ''
Write-Host '============================================' -ForegroundColor Magenta
Write-Host '  我们的日常纪念册 · 一键发布到公网' -ForegroundColor Magenta
Write-Host '============================================' -ForegroundColor Magenta
Write-Host ''

# 1. Auto-pick newest default-album*.json from Downloads
if (Test-Path $DownloadsDir) {
    $candidates = Get-ChildItem -Path $DownloadsDir -Filter 'default-album*.json' -File -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending
    if ($candidates -and $candidates.Count -gt 0) {
        $latest = $candidates[0]
        $shouldCopy = $false
        if (-not (Test-Path $PresetTarget)) {
            $shouldCopy = $true
        } else {
            $targetContent = Get-Content $PresetTarget -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
            if ($targetContent -match '"useBuiltInSample"\s*:\s*true') {
                $shouldCopy = $true
            } else {
                $targetTime = (Get-Item $PresetTarget).LastWriteTime
                if ($latest.LastWriteTime -gt $targetTime) {
                    $shouldCopy = $true
                }
            }
        }
        if ($shouldCopy) {
            try {
                $parsed = Get-Content $latest.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
                if ($parsed.format -eq 'pocket-photo-album' -and $parsed.album) {
                    Copy-Item -Path $latest.FullName -Destination $PresetTarget -Force
                    Write-Host "[1/4] 已自动导入下载目录最新相册：$($latest.Name)" -ForegroundColor Green
                } else {
                    Write-Host "[1/4] 跳过 $($latest.Name)（不是有效的相册发布包），沿用当前相册。" -ForegroundColor Yellow
                }
            } catch {
                Write-Host "[1/4] 跳过 $($latest.Name)（JSON 读取失败），沿用当前相册。" -ForegroundColor Yellow
            }
        } else {
            Write-Host '[1/4] 已使用当前项目中的最新相册数据。' -ForegroundColor Cyan
        }
    } else {
        Write-Host '[1/4] 下载目录未发现新的 default-album.json，按当前项目内容发布。' -ForegroundColor Cyan
    }
}

# 2. Build production bundle
Write-Host '[2/4] 正在构建网站生产包 (tsc + vite build)...' -ForegroundColor Cyan
npm.cmd run build
if ($LASTEXITCODE -ne 0) {
    Write-Host '[错误] 构建失败，请查看上方报错信息。' -ForegroundColor Red
    exit 1
}

# 3. Resolve origin URL and push source to main if changed
$OriginUrl = (git remote get-url origin 2>$null).Trim()
if (-not $OriginUrl) {
    Write-Host '[错误] 未检测到 Git 远程仓库 origin。' -ForegroundColor Red
    exit 1
}

if (-not $PagesUrl) {
    if ($OriginUrl -match 'github\.com[:/]([^/]+)/([^/.]+?)(\.git)?$') {
        $Owner = $Matches[1].ToLowerInvariant()
        $Repo = $Matches[2]
        $PagesUrl = "https://$Owner.github.io/$Repo/"
    }
}

Write-Host '[3/4] 正在同步源代码到 GitHub main 分支...' -ForegroundColor Cyan
$status = git status --porcelain
if ($status) {
    git add -A
    $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
    git commit -m "Update album ($stamp)"
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[错误] Git 提交失败。' -ForegroundColor Red
        exit 1
    }
}
git push origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host '[错误] 推送 main 分支失败，请检查网络连接或 GitHub 登录状态。' -ForegroundColor Red
    exit 1
}

# 4. Publish dist/ cleanly as a single orphan commit to gh-pages
Write-Host '[4/4] 正在发布网站静态产物到 gh-pages 分支...' -ForegroundColor Cyan
if (Test-Path $TempGhPages) {
    Remove-Item -Path $TempGhPages -Recurse -Force
}
New-Item -ItemType Directory -Path $TempGhPages -Force | Out-Null

try {
    Copy-Item -Path (Join-Path $ProjectDir 'dist\*') -Destination $TempGhPages -Recurse -Force
    New-Item -ItemType File -Path (Join-Path $TempGhPages '.nojekyll') -Force | Out-Null

    Push-Location $TempGhPages
    $userName = (git -C $ProjectDir config user.name 2>$null)
    $userEmail = (git -C $ProjectDir config user.email 2>$null)
    git init -b gh-pages | Out-Null
    if ($userName) { git config user.name $userName }
    if ($userEmail) { git config user.email $userEmail }
    git remote add origin $OriginUrl
    git add -A
    $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
    git commit -m "Deploy GitHub Pages ($stamp)" | Out-Null
    git push --force origin gh-pages
    $pushExit = $LASTEXITCODE
    Pop-Location

    if ($pushExit -ne 0) {
        Write-Host '[错误] 推送 gh-pages 分支失败。' -ForegroundColor Red
        exit 1
    }
} finally {
    if (Test-Path $TempGhPages) {
        Remove-Item -Path $TempGhPages -Recurse -Force
    }
}

Write-Host ''
Write-Host '============================================' -ForegroundColor Green
Write-Host '  发布完成！' -ForegroundColor Green
if ($PagesUrl) {
    Write-Host "  公网网址：$PagesUrl" -ForegroundColor Green
    Write-Host '  （GitHub Pages 通常需要 20~60 秒刷新生效）' -ForegroundColor Yellow
}
Write-Host '============================================' -ForegroundColor Green

if ($PagesUrl -and (-not $NoBrowser)) {
    Write-Host '正在等待公网网址生效...' -ForegroundColor Cyan
    $live = $false
    for ($i = 0; $i -lt 24; $i++) {
        Start-Sleep -Seconds 5
        try {
            $resp = Invoke-WebRequest -Uri $PagesUrl -UseBasicParsing -TimeoutSec 5
            if ($resp.StatusCode -eq 200) {
                $live = $true
                break
            }
        } catch {
            # keep polling
        }
    }
    Start-Process $PagesUrl
    if ($live) {
        Write-Host '公网网址已生效，已在浏览器打开！' -ForegroundColor Green
    } else {
        Write-Host '已在浏览器打开网址；若暂显示 404，请稍候约 30 秒再刷新。' -ForegroundColor Yellow
    }
}

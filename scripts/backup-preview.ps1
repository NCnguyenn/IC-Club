$ErrorActionPreference = 'Stop'
$step = 'kiểm tra môi trường'
try {
    Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
    if ($env:CONTEXT -eq 'production' -or $env:APP_ENV -eq 'production') { throw 'production' }
    if (-not $env:PG_DUMP_PATH -or -not (Test-Path -LiteralPath $env:PG_DUMP_PATH -PathType Leaf)) { throw 'pg_dump' }

    $step = 'đối chiếu dự án và nhánh'
    $projects = @(neon projects list -o json 2>$null | Out-String | ConvertFrom-Json)
    if ($LASTEXITCODE) { throw 'projects' }
    $project = @($projects | ForEach-Object { $_ } | Where-Object { $_.name -eq 'btec-ic-club' })
    if ($project.Count -ne 1 -or -not $project[0].id) { throw 'project' }
    $branches = @(neon branches list --project-id $project[0].id -o json 2>$null | Out-String | ConvertFrom-Json)
    if ($LASTEXITCODE) { throw 'branches' }
    $preview = @($branches | ForEach-Object { $_ } | Where-Object { $_.name -eq 'preview' -and $_.primary -eq $false })
    if ($preview.Count -ne 1 -or $preview[0].id -notmatch '^br-[a-z0-9-]+$') { throw 'preview' }

    $step = 'sao lưu Preview'
    $env:APP_ENV = 'preview'
    $env:PREVIEW_BRANCH_ID = $preview[0].id
    $env:P0_ARCHIVE = $null
    $output = npm run backup:preview --silent 2>$null
    if ($LASTEXITCODE) { throw 'backup' }
    $files = @($output | Where-Object { $_ -cmatch '^BTEC_ARCHIVE=preview-[0-9TZ-]+\.dpapi$' })
    if ($files.Count -ne 1) { throw 'archive' }

    $step = 'phục hồi biệt lập'
    $env:P0_ARCHIVE = $files[0].Substring('BTEC_ARCHIVE='.Length)
    npm run backup:verify --silent *> $null
    if ($LASTEXITCODE) { throw 'restore' }
    Write-Output "BTEC_VERIFIED=$env:P0_ARCHIVE"
    exit 0
} catch {
    [Console]::Error.WriteLine("Dừng ở bước $step. Giữ nguyên bản tốt trước đó.")
    exit 1
}

$ErrorActionPreference = "Stop"

$bucket = "rephone-db-backup-244996202"
$profile = "rephone-backup"
$region = "ap-south-1"
$endpoint = "http://127.0.0.1:8000"
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd_HH-mm-ss-fff")

$tables = @(
    "rephone-products",
    "rephone-orders",
    "rephone-users"
)

$backupRoot = Join-Path $env:LOCALAPPDATA "RePhoneBackups"
$backupDir = Join-Path $backupRoot $timestamp

New-Item -ItemType Directory -Force $backupDir | Out-Null

$envNames = @(
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
    "AWS_SESSION_TOKEN",
    "AWS_SECURITY_TOKEN",
    "AWS_PROFILE"
)

$savedEnv = @{}

foreach ($name in $envNames) {
    $savedEnv[$name] = [Environment]::GetEnvironmentVariable($name, "Process")
}

try {
    $env:AWS_ACCESS_KEY_ID = "local"
    $env:AWS_SECRET_ACCESS_KEY = "local"

    Remove-Item Env:AWS_SESSION_TOKEN,Env:AWS_SECURITY_TOKEN,Env:AWS_PROFILE -ErrorAction SilentlyContinue

    foreach ($table in $tables) {
        Write-Host "Backing up: $table"

        $result = aws dynamodb scan `
            --table-name $table `
            --endpoint-url $endpoint `
            --region ap-southeast-2 `
            --output json `
            --no-cli-pager

        if ($LASTEXITCODE -ne 0) {
            throw "Export failed: $table"
        }

        $json = $result -join "`n"
        $parsed = $json | ConvertFrom-Json

        $file = Join-Path $backupDir "$table.json"

        [System.IO.File]::WriteAllText(
            $file,
            $json,
            (New-Object System.Text.UTF8Encoding($false))
        )

        Write-Host "Exported $($parsed.Items.Count) records"
    }

    foreach ($name in $envNames) {
        Remove-Item "Env:$name" -ErrorAction SilentlyContinue
    }

    $manifest = @()

    foreach ($table in $tables) {
        $file = Join-Path $backupDir "$table.json"
        $key = "database-backups/$timestamp/$table.json"

        $hash = (Get-FileHash $file -Algorithm SHA256).Hash

        aws s3 cp $file "s3://$bucket/$key" `
            --profile $profile `
            --region $region `
            --sse AES256 `
            --only-show-errors

        if ($LASTEXITCODE -ne 0) {
            throw "Upload failed: $table"
        }

        $remote = aws s3api head-object `
            --bucket $bucket `
            --key $key `
            --profile $profile `
            --region $region `
            --output json

        if ($LASTEXITCODE -ne 0) {
            throw "Remote verification failed: $table"
        }

        $metadata = $remote | ConvertFrom-Json

        if ($metadata.ContentLength -ne (Get-Item $file).Length) {
            throw "Backup size mismatch: $table"
        }

        $manifest += @{
            Table = $table
            Key = $key
            SHA256 = $hash
            Bytes = (Get-Item $file).Length
        }

        Write-Host "Cloud backup verified: $table" -ForegroundColor Green
    }

    $manifestFile = Join-Path $backupDir "manifest.json"

    @{
        TimestampUTC = $timestamp
        Status = "COMPLETE"
        Tables = $manifest
    } | ConvertTo-Json -Depth 10 |
        Set-Content $manifestFile -Encoding utf8

    aws s3 cp $manifestFile `
        "s3://$bucket/database-backups/$timestamp/manifest.json" `
        --profile $profile `
        --region $region `
        --sse AES256 `
        --only-show-errors

    if ($LASTEXITCODE -ne 0) {
        throw "Manifest upload failed"
    }

    Write-Host "========================================" -ForegroundColor Green
    Write-Host "REPHONE DATABASE BACKUP SUCCESSFUL" -ForegroundColor Green
    Write-Host "Bucket: $bucket"
    Write-Host "Backup: database-backups/$timestamp/"
    Write-Host "Tables: 3"
    Write-Host "========================================"

    Remove-Item $backupDir -Recurse -Force
}
finally {
    foreach ($name in $envNames) {
        [Environment]::SetEnvironmentVariable(
            $name,
            $savedEnv[$name],
            "Process"
        )
    }
}

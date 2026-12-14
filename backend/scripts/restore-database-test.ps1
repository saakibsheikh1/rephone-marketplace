$ErrorActionPreference = "Stop"

$bucket = "rephone-db-backup-244996202"
$profile = "rephone-backup"
$region = "ap-south-1"
$endpoint = "http://127.0.0.1:8000"
$prefix = "database-backups/2026-12-14_10-25-05-508"
$suffix = (Get-Date).ToString("yyyyMMddHHmmss")

$restoreDir = Join-Path $env:LOCALAPPDATA "RePhoneRestore\$suffix"
New-Item -ItemType Directory -Force $restoreDir | Out-Null

$tables = @{
    "rephone-products" = "id"
    "rephone-orders" = "orderId"
    "rephone-users" = "email"
}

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
    foreach ($name in $envNames) {
        Remove-Item "Env:$name" -ErrorAction SilentlyContinue
    }

    Write-Host "Downloading cloud backup..."

    aws s3 cp "s3://$bucket/$prefix/" $restoreDir `
        --recursive `
        --profile $profile `
        --region $region `
        --only-show-errors

    if ($LASTEXITCODE -ne 0) {
        throw "Backup download failed"
    }

    $manifest = Get-Content "$restoreDir\manifest.json" -Raw |
        ConvertFrom-Json

    if ($manifest.Status -ne "COMPLETE") {
        throw "Incomplete backup"
    }

    foreach ($table in $tables.Keys) {
        $entry = @($manifest.Tables | Where-Object {
            $_.Table -eq $table
        })

        if ($entry.Count -ne 1) {
            throw "Missing manifest entry: $table"
        }

        $file = Join-Path $restoreDir "$table.json"
        $hash = (Get-FileHash $file -Algorithm SHA256).Hash

        if ($hash -ne $entry[0].SHA256) {
            throw "Checksum mismatch: $table"
        }

        Write-Host "Integrity verified: $table" -ForegroundColor Green
    }

    $env:AWS_ACCESS_KEY_ID = "local"
    $env:AWS_SECRET_ACCESS_KEY = "local"

    foreach ($table in $tables.Keys) {

        $key = $tables[$table]
        $testTable = "$table-restore-$suffix"

        Write-Host "Creating test table: $testTable"

        aws dynamodb create-table `
            --table-name $testTable `
            --attribute-definitions "AttributeName=$key,AttributeType=S" `
            --key-schema "AttributeName=$key,KeyType=HASH" `
            --billing-mode PAY_PER_REQUEST `
            --endpoint-url $endpoint `
            --region ap-southeast-2 `
            --no-cli-pager | Out-Null

        if ($LASTEXITCODE -ne 0) {
            throw "Test table creation failed"
        }

        $backup = Get-Content "$restoreDir\$table.json" -Raw |
            ConvertFrom-Json

        $expected = @($backup.Items).Count

        foreach ($item in $backup.Items) {

            $itemFile = Join-Path $restoreDir "item.json"
            $json = $item | ConvertTo-Json -Depth 100 -Compress

            [System.IO.File]::WriteAllText(
                $itemFile,
                $json,
                (New-Object System.Text.UTF8Encoding($false))
            )

            aws dynamodb put-item `
                --table-name $testTable `
                --item "file://$itemFile" `
                --endpoint-url $endpoint `
                --region ap-southeast-2 `
                --no-cli-pager | Out-Null

            if ($LASTEXITCODE -ne 0) {
                throw "Record restoration failed"
            }
        }

        $result = aws dynamodb scan `
            --table-name $testTable `
            --select COUNT `
            --consistent-read `
            --endpoint-url $endpoint `
            --region ap-southeast-2 `
            --output json `
            --no-cli-pager

        if ($LASTEXITCODE -ne 0) {
            throw "Restoration verification failed"
        }

        $actual = ($result | ConvertFrom-Json).Count

        if ($actual -ne $expected) {
            throw "Record count mismatch: $testTable"
        }

        Write-Host "Restored: $actual/$expected records" -ForegroundColor Green
    }

    Write-Host "========================================"
    Write-Host "DISASTER RECOVERY TEST PASSED" -ForegroundColor Green
    Write-Host "All three tables restored successfully"
    Write-Host "Live database unchanged"
    Write-Host "Test table suffix: $suffix"
    Write-Host "========================================"

    Remove-Item $restoreDir -Recurse -Force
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

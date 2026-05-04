Get-ChildItem -Path "src/app/api" -Recurse -Filter "*.ts" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $newContent = $content -replace '\{ params \}: \{ params: \{ id: string \} \}', '{ params }: { params: Promise<{ id: string }> }'
    $newContent = $newContent -replace '\{ params \}: \{ params: \{ listingId: string \} \}', '{ params }: { params: Promise<{ listingId: string }> }'
    $newContent = $newContent -replace 'const \{ id \} = params;', 'const { id } = await params;'
    $newContent = $newContent -replace 'const \{ listingId \} = params;', 'const { listingId } = await params;'
    Set-Content -Path $_.FullName -Value $newContent -NoNewline
}
Write-Output "Fixed all route files with dynamic params"

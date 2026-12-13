$ErrorActionPreference = 'Continue'
. '/home/runner/work/hisho/hisho/install/install.ps1'
$hishoNoMain = $env:HISHO_INSTALL_NO_MAIN

$tmp = Join-Path ([IO.Path]::GetTempPath()) ('hisho-check-' + [Guid]::NewGuid().ToString('N').Substring(0, 6))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

# 1) tar が失敗する（tar でない中身）
$junk = Join-Path $tmp 'hisho.tar.gz'
[IO.File]::WriteAllText($junk, 'this is not a tarball')
try {
  Expand-HishoTar $junk (Join-Path $tmp 'src') 'hisho.tar.gz'
  Write-Output 'FAIL: did not throw'
} catch {
  Write-Output ('THROWN: ' + $_.Exception.Message)
}

# 2) tar が成功し、stderr に警告を出す（絶対パスの項目は取り出すときに「/ を落とした」と言う）
$abs = Join-Path $tmp 'abs.txt'
[IO.File]::WriteAllText($abs, 'x')
$warn = Join-Path $tmp 'warn.tar.gz'
& tar -czf $warn -P $abs
Write-Output ('created warn.tar.gz: ' + $LASTEXITCODE)
try {
  Expand-HishoTar $warn (Join-Path $tmp 'warnsrc') 'warn.tar.gz'
  Write-Output ('SUCCESS-EXIT: ' + $LASTEXITCODE)
  Write-Output ('extracted: ' + (Get-ChildItem -LiteralPath (Join-Path $tmp 'warnsrc') | ForEach-Object Name))
} catch {
  Write-Output ('FAIL (threw on a warning): ' + $_.Exception.Message)
}

# 3) 呼び出し側が $ErrorActionPreference = 'Stop' でも、成功する展開は通る
$ErrorActionPreference = 'Stop'
try {
  Expand-HishoTar $warn (Join-Path $tmp 'warn2') 'warn.tar.gz'
  Write-Output 'STOP-MODE-SUCCESS'
} catch {
  Write-Output ('STOP-MODE-FAIL: ' + $_.Exception.Message)
}
Remove-Item -LiteralPath $tmp -Recurse -Force

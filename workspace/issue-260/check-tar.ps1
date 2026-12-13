$ErrorActionPreference = 'Continue'
. '/home/runner/work/hisho/hisho/install/install.ps1'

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

# 2) 空の tarball 相当（gzip ではあるが tar でない）でも throw するか
$gz = Join-Path $tmp 'hisho2.tar.gz'
& gzip -c $junk > $gz
try { Expand-HishoTar $gz (Join-Path $tmp 'src2') 'hisho.tar.gz'; Write-Output 'FAIL2' } catch { Write-Output ('THROWN2: ' + $_.Exception.Message) }

# 3) tar が成功し、stderr に警告を出す（絶対パスの項目）
$abs = Join-Path $tmp 'abs.txt'
[IO.File]::WriteAllText($abs, 'x')
$warn = Join-Path $tmp 'warn.tar.gz'
& tar -czf $warn -P $abs
try {
  Expand-HishoTar $warn (Join-Path $tmp 'warnsrc') 'warn.tar.gz'
  Write-Output ('SUCCESS-EXIT: ' + $LASTEXITCODE)
} catch {
  Write-Output ('FAIL (threw on a warning): ' + $_.Exception.Message)
}

# 4) 呼び出し側が Stop でも、成功する展開は通る
$ErrorActionPreference = 'Stop'
try {
  Expand-HishoTar $warn (Join-Path $tmp 'warn2') 'warn.tar.gz'
  Write-Output 'STOP-MODE-SUCCESS'
} catch {
  Write-Output ('STOP-MODE-FAIL: ' + $_.Exception.Message)
}
Remove-Item -LiteralPath $tmp -Recurse -Force

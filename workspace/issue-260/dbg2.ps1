$tmp = Join-Path ([IO.Path]::GetTempPath()) ('dbg-' + [Guid]::NewGuid().ToString('N').Substring(0,6))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
$junk = Join-Path $tmp 'junk.bin'
[IO.File]::WriteAllText($junk, 'this is not a tarball')
$gz = Join-Path $tmp 'junk.tar.gz'
& gzip -c $junk > $gz
Write-Output ("gzip exit=" + $LASTEXITCODE + " size=" + (Get-Item $gz).Length)
Write-Output ("which: " + (Get-Command tar.exe).Source)
$r = & tar.exe -xzf $gz -C $tmp --strip-components=1
Write-Output ("tar exit=" + $LASTEXITCODE + " out=[" + ($r -join '|') + "]")
Write-Output ("file head: " + ((Get-Content -LiteralPath $gz -Encoding Byte -TotalCount 8 | ForEach-Object { $_.ToString('x2') }) -join ' '))
Remove-Item -LiteralPath $tmp -Recurse -Force

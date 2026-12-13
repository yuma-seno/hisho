. '/home/runner/work/hisho/hisho/install/install.ps1'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('dbg-' + [Guid]::NewGuid().ToString('N').Substring(0,6))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
$junk = Join-Path $tmp 'junk.bin'
[IO.File]::WriteAllText($junk, 'this is not a tarball')
$gz = Join-Path $tmp 'junk.tar.gz'
& gzip -c $junk > $gz
Write-Output ("gz exit: " + $LASTEXITCODE + " size: " + (Get-Item $gz).Length)
$out = @(& tar.exe -xzf $gz -C $tmp --strip-components=1 2>&1 | ForEach-Object { "$_".Trim() } | Where-Object { $_ })
Write-Output ("tar exit: " + $LASTEXITCODE)
Write-Output ("lines: " + ($out -join ' | '))
Write-Output ("lines count: " + $out.Count)
try { Expand-HishoTar $gz (Join-Path $tmp 'o') 'hisho.tar.gz'; Write-Output 'no throw' } catch { Write-Output ('caught: ' + $_.Exception.Message) }
Remove-Item -LiteralPath $tmp -Recurse -Force

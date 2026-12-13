$tmp = '/tmp/atomaton-workspace/dbg3'
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
$junk = Join-Path $tmp 'junk.bin'
[IO.File]::WriteAllText($junk, 'this is not a tarball')
$gz = Join-Path $tmp 'junk.tar.gz'
& gzip -c $junk > $gz
Write-Output ("size=" + (Get-Item $gz).Length)

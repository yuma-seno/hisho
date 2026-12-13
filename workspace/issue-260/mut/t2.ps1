$ErrorActionPreference = 'Continue'
. '/home/runner/work/hisho/hisho/install/install.ps1'
Expand-HishoTar '/tmp/atomaton-workspace/mut/junk.tar.gz' '/tmp/atomaton-workspace/mut/dest' 'hisho.tar.gz'
Write-Output 'went-on'

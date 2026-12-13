$ErrorActionPreference = 'Continue'
. '/tmp/atomaton-workspace/mut/install.ps1'
Expand-HishoTar '/tmp/atomaton-workspace/mut/junk.tar.gz' '/tmp/atomaton-workspace/mut/dest' 'hisho.tar.gz'
Write-Output 'went-on'

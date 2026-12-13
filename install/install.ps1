# hisho one-line installer for Windows (PowerShell 5.1 or later).
#   irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 | iex
# It downloads hisho.tar.gz and bun, checks bun against bun.lock (sha512), then runs install/setup.ts,
# which builds the version folder, points `current` at it and writes the `hisho` entry in ~\.local\bin.
# This script then puts ~\.local\bin on the user PATH.
#   $env:HISHO_SOURCE   a URL or a .tar.gz path to use instead of the latest release (trial installs and tests)
#   $env:HISHO_PATH_KEY registry key that holds the user PATH (default HKCU:\Environment; tests only)
# Keep this file ASCII only (a download without a BOM is read as the ANSI code page).
# Language: messages shown before bun runs (this file, and the hisho / hisho.cmd entries) are English with "hisho:".
# PowerShell 5.1 reads a BOM-less file as ANSI and cmd reads a batch file in the OEM code page, so Japanese would be garbled.
# Messages shown after bun runs (setup.ts and later) are Japanese with the full-width colon after "hisho".
# Everything is a function and the last line calls the main one: a download cut short never runs half a script.
# Do not use `exit` here: under `irm | iex` it would close the user's PowerShell window.
# HISHO_INSTALL_NO_MAIN=1 only defines the functions (tests).

# The same logic is in install/setup.ts (detectTarget); installer.test compares the results.
function Get-HishoTarget {
  $a = $env:PROCESSOR_ARCHITEW6432
  if (-not $a) { $a = $env:PROCESSOR_ARCHITECTURE }
  switch ($a) {
    'AMD64' { return 'windows-x64' }
    'ARM64' { return 'windows-aarch64' }
    default { throw "hisho: this CPU ($a) is not supported" }
  }
}

# Get-HishoFile <url or path> <out> [message for HTTP 404]: HISHO_SOURCE may be a local file
function Get-HishoFile($Source, $Out, $NotFound = 'not found') {
  if ($Source -notmatch '^https?://') {
    if (-not (Test-Path -LiteralPath $Source -PathType Leaf)) { throw "hisho: file not found: $Source" }
    Copy-Item -LiteralPath $Source -Destination $Out -Force
    return
  }
  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  } catch { }
  $old = $ProgressPreference
  $ProgressPreference = 'SilentlyContinue'
  try {
    # no proxy argument: the proxy settings of the OS (PAC and sign-in included) are used as they are
    Invoke-WebRequest -UseBasicParsing -Uri $Source -OutFile $Out
  } catch {
    $code = 0
    try { $code = [int]$_.Exception.Response.StatusCode } catch { }
    if ($code -eq 404) { throw "hisho: $NotFound ($Source)" }
    if ($code -gt 0) { throw "hisho: download failed: HTTP $code ($Source)" }
    throw "hisho: cannot connect ($Source). Check the network and proxy settings and try again"
  } finally {
    $ProgressPreference = $old
  }
}

# The same logic is in install/setup.ts (parseBunLock); installer.test compares the results.
# Get-HishoBunLock <bun.lock> <target>: returns @(version, sha512-...) from the line that starts with "@oven/bun-<target>": [
# (the "bun": [ line lists the same names as optional dependencies; a longer target never matches because of the closing quote)
function Get-HishoBunLock($Lock, $Target) {
  $name = [regex]::Escape("@oven/bun-$Target")
  $re = '^\s*"' + $name + '": \["' + $name + '@([^"]+)".*"(sha512-[^"]+)"'
  foreach ($line in [IO.File]::ReadAllLines($Lock)) {
    $m = [regex]::Match($line, $re)
    if ($m.Success) { return @($m.Groups[1].Value, $m.Groups[2].Value) }
  }
  throw "hisho: bun.lock has no @oven/bun-$Target : this machine is not supported"
}

# Test-HishoSha512 <file> <sha512-base64 from bun.lock>
function Test-HishoSha512($File, $Want) {
  $hex = (Get-FileHash -LiteralPath $File -Algorithm SHA512).Hash
  $bytes = New-Object byte[] 64
  for ($i = 0; $i -lt 64; $i++) { $bytes[$i] = [Convert]::ToByte($hex.Substring($i * 2, 2), 16) }
  $got = 'sha512-' + [Convert]::ToBase64String($bytes)
  return ($got -ceq $Want)
}

# tar says why it failed on stderr and nowhere else, so it is captured here instead of being left to the console:
# when tar fails the reason is part of the message, and when it succeeds the lines are shown on stderr as before.
# $ErrorActionPreference is Continue inside this function only: 2>&1 turns every stderr line into an error record,
# and a warning on stderr must not end the install just because the caller's session has set Stop.
function Expand-HishoTar($Tar, $Dest, $What) {
  $exe = Join-Path $env:SystemRoot 'System32\tar.exe'
  if (-not (Test-Path -LiteralPath $exe)) { $exe = 'tar.exe' }
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  $ErrorActionPreference = 'Continue'
  $lines = @(& $exe -xzf $Tar -C $Dest --strip-components=1 2>&1 | ForEach-Object { "$_".Trim() } | Where-Object { $_ })
  if ($LASTEXITCODE -eq 0) {
    foreach ($line in $lines) { $Host.UI.WriteErrorLine($line) }
    return
  }
  $why = $lines -join ' / '
  if (-not $why) { $why = 'tar said nothing' }
  throw "hisho: cannot extract $What (cut short? try again): $why"
}

# Send-HishoEnvironmentChange: tells open windows that the environment changed (WM_SETTINGCHANGE), so new terminals see the new PATH.
# Only the main flow calls this (tests that write a test registry key must not broadcast to real windows).
function Send-HishoEnvironmentChange {
  try {
    if (-not ('Hisho.Native' -as [type])) {
      Add-Type -Namespace 'Hisho' -Name 'Native' -MemberDefinition '[System.Runtime.InteropServices.DllImport("user32.dll", CharSet = System.Runtime.InteropServices.CharSet.Auto, SetLastError = true)] public static extern System.IntPtr SendMessageTimeout(System.IntPtr hWnd, uint Msg, System.UIntPtr wParam, string lParam, uint fuFlags, uint uTimeout, out System.UIntPtr lpdwResult);'
    }
    $r = [UIntPtr]::Zero
    [void][Hisho.Native]::SendMessageTimeout([IntPtr]0xffff, 0x1A, [UIntPtr]::Zero, 'Environment', 2, 5000, [ref]$r)
  } catch { }
}

# Add-HishoPath: puts <USERPROFILE>\.local\bin at the front of the user PATH (once), keeping the value an expandable string.
# Returns $true when it changed the registry value (then the caller sends Send-HishoEnvironmentChange)
function Add-HishoPath {
  $key = $env:HISHO_PATH_KEY
  if (-not $key) { $key = 'HKCU:\Environment' }
  $bin = Join-Path $env:USERPROFILE '.local\bin'
  if (-not (Test-Path -LiteralPath $key)) { New-Item -Path $key -Force | Out-Null }
  $raw = [string](Get-Item -LiteralPath $key).GetValue('Path', '', 'DoNotExpandEnvironmentNames')
  $want = $bin.TrimEnd('\')
  $has = $false
  foreach ($e in $raw.Split(';')) {
    if (-not $e.Trim()) { continue }
    if ([Environment]::ExpandEnvironmentVariables($e.Trim()).TrimEnd('\') -ieq $want) { $has = $true }
  }
  if (-not $has) {
    $new = $bin
    if ($raw) { $new = $bin + ';' + $raw }
    Set-ItemProperty -LiteralPath $key -Name 'Path' -Value $new -Type ExpandString
    Write-Host "hisho: added $bin to your user PATH. New terminals will find hisho."
  }
  $inSession = $false
  foreach ($e in $env:Path.Split(';')) {
    if ($e.Trim() -and [Environment]::ExpandEnvironmentVariables($e.Trim()).TrimEnd('\') -ieq $want) { $inSession = $true }
  }
  if (-not $inSession) { $env:Path = $bin + ';' + $env:Path }
  return (-not $has)
}

function Install-Hisho {
  $target = Get-HishoTarget
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ('hisho-install-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  try {
    $url = $env:HISHO_SOURCE
    if (-not $url) { $url = 'https://github.com/yuma-seno/hisho/releases/latest/download/hisho.tar.gz' }
    Write-Host "hisho: downloading ($target)"
    $tgz = Join-Path $tmp 'hisho.tar.gz'
    Get-HishoFile $url $tgz 'no version has been published yet'
    $src = Join-Path $tmp 'src'
    Expand-HishoTar $tgz $src 'hisho.tar.gz'
    $lock = Join-Path $src 'bun.lock'
    $setup = Join-Path $src 'install\setup.ts'
    if (-not ((Test-Path -LiteralPath $lock) -and (Test-Path -LiteralPath $setup))) {
      throw 'hisho: hisho.tar.gz is not a hisho release (bun.lock or install/setup.ts is missing)'
    }
    $pair = Get-HishoBunLock $lock $target
    $bver = $pair[0]
    $bsum = $pair[1]
    $btgz = Join-Path $tmp 'bun.tgz'
    Get-HishoFile "https://registry.npmjs.org/@oven/bun-$target/-/bun-$target-$bver.tgz" $btgz
    if (-not (Test-HishoSha512 $btgz $bsum)) { throw 'hisho: the sha512 of the downloaded bun does not match bun.lock: not installing' }
    $bunDir = Join-Path $tmp 'bunpkg'
    Expand-HishoTar $btgz $bunDir 'bun'
    $bun = Join-Path $bunDir 'bin\bun.exe'
    $got = (& $bun --version)
    if ($LASTEXITCODE -ne 0 -or "$got".Trim() -ne $bver) { throw "hisho: the downloaded bun does not report version $bver" }
    & $bun $setup --tarball $tgz --bun $bun
    if ($LASTEXITCODE -ne 0) { throw "hisho: setup failed (exit code $LASTEXITCODE). The reason is above" }
    if (Add-HishoPath) { Send-HishoEnvironmentChange }
  } finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
}

if ($env:HISHO_INSTALL_NO_MAIN -ne '1') { Install-Hisho }

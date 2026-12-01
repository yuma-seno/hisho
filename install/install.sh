#!/bin/sh
# hisho one-line installer for Mac and Linux (curl | sh).
#   curl -fsSL https://github.com/yuma-seno/hisho/releases/latest/download/install.sh | sh
# It downloads hisho.tar.gz and bun, checks bun against bun.lock (sha512), then runs install/setup.ts,
# which builds the version folder, points `current` at it and writes the `hisho` entry in ~/.local/bin.
#   HISHO_SOURCE   a URL or a .tar.gz path to use instead of the latest release (trial installs and tests)
#   HTTPS_PROXY    set this behind a proxy
# Language: messages shown before bun runs (this file, and the hisho / hisho.cmd entries) are English with "hisho:".
# A BOM-less PowerShell 5.1 file is read as ANSI and a batch file in the OEM code page, so the Windows side cannot use Japanese; this file follows it.
# Messages shown after bun runs (setup.ts and later) are Japanese with the full-width colon after "hisho".
# Everything is a function and the last line calls the main one: a download cut short never runs half a script.
# HISHO_INSTALL_NO_MAIN=1 only defines the functions (tests).

hi_die() {
  echo "hisho: $*" >&2
  exit 1
}

# bun.lock target name: linux-x64, linux-aarch64-musl, darwin-aarch64, ...
# The same logic is in install/setup.ts (detectTarget); installer.test compares the results.
hi_target() {
  hi_os=$(uname -s)
  hi_m=$(uname -m)
  case "$hi_m" in
    x86_64 | amd64) hi_arch=x64 ;;
    aarch64 | arm64) hi_arch=aarch64 ;;
    *) hi_die "this CPU ($hi_m) is not supported" ;;
  esac
  case "$hi_os" in
    Darwin)
      # an x64 shell under Rosetta on an Apple silicon Mac: the machine is arm64
      if [ "$hi_arch" = x64 ] && [ "$(sysctl -n sysctl.proc_translated 2>/dev/null </dev/null)" = 1 ]; then hi_arch=aarch64; fi
      echo "darwin-$hi_arch"
      ;;
    Linux)
      hi_musl=
      if ldd --version 2>&1 </dev/null | grep -qi musl; then hi_musl=-musl; fi
      if [ -z "$hi_musl" ]; then
        for hi_f in /lib/ld-musl-*; do
          if [ -e "$hi_f" ]; then hi_musl=-musl; fi
        done
      fi
      echo "linux-$hi_arch$hi_musl"
      ;;
    *) hi_die "this OS ($hi_os) is not supported" ;;
  esac
}

# hi_get <url or path> <out> [message for HTTP 404]: HISHO_SOURCE may be a local file
hi_get() {
  case "$1" in
    http://* | https://*) ;;
    *)
      [ -f "$1" ] || hi_die "file not found: $1"
      cp "$1" "$2" || hi_die "cannot copy $1"
      return 0
      ;;
  esac
  command -v curl >/dev/null 2>&1 || hi_die "curl is required (install it with your package manager and try again)"
  hi_code=$(curl -sSL --connect-timeout 30 -o "$2" -w '%{http_code}' "$1" </dev/null) ||
    hi_die "cannot connect ($1). Behind a proxy, set HTTPS_PROXY and try again"
  case "$hi_code" in
    200) ;;
    404) hi_die "${3:-not found} ($1)" ;;
    *) hi_die "download failed: HTTP $hi_code ($1)" ;;
  esac
}

# The same logic is in install/setup.ts (parseBunLock); installer.test compares the results.
# hi_lock <bun.lock> <target>: prints "<version> <sha512-...>" from the line that starts with "@oven/bun-<target>": [
# (the "bun": [ line lists the same names as optional dependencies; a longer target such as -musl never matches)
hi_lock() {
  hi_line=$(grep -F "\"@oven/bun-$2\": [\"@oven/bun-$2@" "$1" | head -n 1)
  [ -n "$hi_line" ] || hi_die "bun.lock has no @oven/bun-$2: this machine is not supported"
  hi_ver=$(printf '%s\n' "$hi_line" | sed "s/.*\"@oven\/bun-$2@\([^\"]*\)\".*/\1/")
  hi_sum=$(printf '%s\n' "$hi_line" | sed 's/.*"\(sha512-[^"]*\)".*/\1/')
  echo "$hi_ver $hi_sum"
}

# hi_check_sha512 <file> <sha512-base64 from bun.lock>: succeeds when they match
hi_check_sha512() {
  hi_want=${2#sha512-}
  if command -v openssl >/dev/null 2>&1; then
    hi_got=$(openssl dgst -sha512 -binary <"$1" | openssl base64 -A)
    [ "$hi_got" = "$hi_want" ]
    return
  fi
  if command -v sha512sum >/dev/null 2>&1; then
    hi_got=$(sha512sum "$1" | cut -d ' ' -f 1)
  else
    hi_got=$(shasum -a 512 "$1" | cut -d ' ' -f 1)
  fi
  hi_exp=$(printf '%s' "$hi_want" | base64 -d | od -An -v -tx1 | tr -d ' \n')
  [ "$hi_got" = "$hi_exp" ]
}

hi_path_note() {
  case ":$PATH:" in
    *":$HOME/.local/bin:"*) ;;
    *)
      echo
      echo "Add ~/.local/bin to your PATH to run hisho (put this line in your shell profile):"
      echo '  export PATH="$HOME/.local/bin:$PATH"'
      ;;
  esac
}

hi_main() {
  hi_t=$(hi_target) || exit 1
  hi_tmp=$(mktemp -d "${TMPDIR:-/tmp}/hisho-install.XXXXXX") || hi_die "cannot create a temporary folder"
  # a signal only has to end the script (the EXIT trap then cleans up); with HUP INT TERM on the same trap the script carried on after it
  trap 'rm -rf "$hi_tmp"' EXIT
  trap 'exit 130' HUP INT TERM
  hi_url=${HISHO_SOURCE:-https://github.com/yuma-seno/hisho/releases/latest/download/hisho.tar.gz}
  echo "hisho: downloading ($hi_t)"
  hi_get "$hi_url" "$hi_tmp/hisho.tar.gz" "no version has been published yet"
  mkdir "$hi_tmp/src"
  tar -xzf "$hi_tmp/hisho.tar.gz" -C "$hi_tmp/src" --strip-components=1 </dev/null || hi_die "cannot extract hisho.tar.gz (cut short? try again)"
  [ -f "$hi_tmp/src/bun.lock" ] && [ -f "$hi_tmp/src/install/setup.ts" ] || hi_die "hisho.tar.gz is not a hisho release (bun.lock or install/setup.ts is missing)"
  hi_pair=$(hi_lock "$hi_tmp/src/bun.lock" "$hi_t") || exit 1
  hi_bver=${hi_pair% *}
  hi_bsum=${hi_pair#* }
  hi_get "https://registry.npmjs.org/@oven/bun-$hi_t/-/bun-$hi_t-$hi_bver.tgz" "$hi_tmp/bun.tgz"
  hi_check_sha512 "$hi_tmp/bun.tgz" "$hi_bsum" || hi_die "the sha512 of the downloaded bun does not match bun.lock: not installing"
  mkdir "$hi_tmp/bunpkg"
  tar -xzf "$hi_tmp/bun.tgz" -C "$hi_tmp/bunpkg" --strip-components=1 </dev/null || hi_die "cannot extract bun"
  hi_bun="$hi_tmp/bunpkg/bin/bun"
  chmod +x "$hi_bun"
  [ "$("$hi_bun" --version </dev/null)" = "$hi_bver" ] || hi_die "the downloaded bun does not report version $hi_bver"
  "$hi_bun" "$hi_tmp/src/install/setup.ts" --tarball "$hi_tmp/hisho.tar.gz" --bun "$hi_bun" </dev/null || exit 1
  hi_path_note
}

[ "${HISHO_INSTALL_NO_MAIN:-}" = 1 ] || hi_main "$@"

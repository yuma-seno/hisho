cache="${RUNNER_TEMP:-/home/runner/work/_temp}/atomaton-tool-cache"
mkdir -p "$cache/config/gh" || true
[ -e "$cache/config/gh/config.yml" ] || touch "$cache/config/gh/config.yml" || true

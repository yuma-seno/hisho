set -x
cache="${RUNNER_TEMP:-/home/runner/work/_temp}/atomaton-tool-cache"
sudo install -d -o atomaton-tools -g atomaton-tools -m 0775 "$cache/config" "$cache/config/gh"
[ -e "$cache/config/gh/config.yml" ] || sudo install -m 0664 -o atomaton-tools -g atomaton-tools /dev/null "$cache/config/gh/config.yml"
sudo setfacl -m "u:$(id -un):rwX,u:atomaton-tools:rwX,u:atomaton-untrusted:rwX,m::rwx" "$cache/config" "$cache/config/gh"
sudo setfacl -d -m "u:$(id -un):rwX,u:atomaton-tools:rwX,u:atomaton-untrusted:rwX,m::rwx" "$cache/config/gh"
sudo setfacl -m "u:$(id -un):rw,u:atomaton-tools:rw,u:atomaton-untrusted:rw,m::rw" "$cache/config/gh/config.yml"

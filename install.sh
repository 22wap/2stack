#!/usr/bin/env bash
# Links every skill into ~/.claude/skills (or the folder given), drops links to removed ones.
set -euo pipefail
root=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
target=${1:-$HOME/.claude/skills}
mkdir -p "$target"
for skill in "$root"/skills/*/; do
  link="$target/$(basename "$skill")"
  if [ -e "$link" ] && [ ! -L "$link" ]; then echo "2stack: $link is a real folder, left as is" >&2; continue; fi
  ln -sfn "${skill%/}" "$link"
done
for link in "$target"/*; do
  [ -L "$link" ] && [ ! -e "$link" ] && [[ $(readlink "$link") == "$root"/* ]] && rm "$link"
done
exit 0

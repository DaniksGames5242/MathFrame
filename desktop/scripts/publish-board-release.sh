#!/usr/bin/env bash
# CI-only: verify reachability and signed monotonicity before stable publication.
set -euo pipefail

[[ "${GITHUB_REF:-}" == refs/heads/main ]] || { echo "::notice::Not main; skip publication"; exit 0; }
if [[ -z "${BOARD_UPDATE_PRIVATE_KEY_PEM:-}" && -z "${BOARD_UPDATE_PUBLIC_KEY_PEM:-}" ]]; then
  echo "::notice::Release trust keys are not configured. Build artifacts remain in Actions; stable is unchanged."
  exit 0
fi
[[ -n "${BOARD_UPDATE_PRIVATE_KEY_PEM:-}" && -n "${BOARD_UPDATE_PUBLIC_KEY_PEM:-}" ]] ||
  { echo "::error::Both release trust keys must be configured; stable is unchanged."; exit 1; }

binaries="${1:-binaries}"
tag="board-build-$GITHUB_RUN_NUMBER-$GITHUB_RUN_ATTEMPT"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

ensure_main() {
  local head
  head="$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/main" --jq .object.sha)"
  [[ "$head" =~ ^[0-9a-f]{40}$ ]] || { echo "::error::Invalid main SHA response"; exit 1; }
  if [[ "$head" != "$GITHUB_SHA" ]]; then
    echo "::notice::Main has moved; stale commit will not replace stable"
    exit 0
  fi
}

check_stable() {
  local count current=-
  rm -f "$scratch/board-updates.json" "$scratch/stable-error"
  stable_exists=yes
  if count="$(gh api "repos/$GITHUB_REPOSITORY/releases/tags/desktop-latest" \
      --jq '[.assets[] | select(.name=="board-updates.json")] | length' 2>"$scratch/stable-error")"; then
    [[ "$count" == 0 || "$count" == 1 ]] || { echo "::error::Invalid stable asset inventory"; exit 1; }
    if [[ "$count" == 1 ]]; then
      gh release download desktop-latest --pattern board-updates.json --dir "$scratch"
      current="$scratch/board-updates.json"
    fi
  elif grep -Eq '^gh: .+ \(HTTP 404\)$' "$scratch/stable-error"; then
    stable_exists=no
  else
    echo "::error::Unable to determine whether stable already has a signed manifest"
    exit 1
  fi
  if node desktop/scripts/verify-board-promotion.js "$binaries/board-updates.json" "$current" \
      "$GITHUB_RUN_NUMBER" "$GITHUB_RUN_ATTEMPT"; then :
  else
    local status=$?
    [[ "$status" == 10 ]] && exit 0
    exit "$status"
  fi
}

ensure_main
node desktop/scripts/sign-board-release.js "$binaries" "$GITHUB_RUN_NUMBER" "$GITHUB_RUN_ATTEMPT"
check_stable
gh release create "$tag" "$binaries"/MathFrame-Board-* \
  --target "$GITHUB_SHA" --title "MathFrame — Доска 1.0.$GITHUB_RUN_NUMBER" \
  --notes "Проверяемая версия для обновления приложения." --latest=false
# Building/uploading may take a while. Re-read GitHub state, never trust the earlier probe here.
check_stable
ensure_main
if [[ "$stable_exists" == no ]]; then
  gh release create desktop-latest --target "$GITHUB_SHA" \
    --title "MathFrame — Доска (приложение)" --notes "Офлайн-доска MathFrame." --latest=false
fi
# The signed envelope points to already uploaded immutable versioned artifacts.
gh release upload desktop-latest "$binaries/board-updates.json" --clobber
# Existing manual download URLs are maintained only for signed, current-main releases.
ensure_main
gh release upload desktop-latest "$binaries"/MathFrame-Board-* --clobber
ensure_main
gh release edit desktop-latest --notes "Сборка 1.0.$GITHUB_RUN_NUMBER из коммита ${GITHUB_SHA:0:7}. Android публикуется только при настроенной стабильной подписи."

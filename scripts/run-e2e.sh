#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
WEB_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

STACK_PID=""

cleanup() {
  if [[ -n "$STACK_PID" ]] && kill -0 "$STACK_PID" 2>/dev/null; then
    kill "$STACK_PID" 2>/dev/null || true
    wait "$STACK_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

wait_for_url() {
  local url="$1"
  local name="$2"
  local attempts="${3:-120}"

  for ((i=1; i<=attempts; i++)); do
    if nc -z 127.0.0.1 "${url##*:}" 2>/dev/null; then
      return 0
    fi
    sleep 1
  done

  echo "[e2e] ${name} 启动超时: ${url}" >&2
  return 1
}

"$SCRIPT_DIR/start-e2e-stack.sh" &
STACK_PID=$!

wait_for_url "http://127.0.0.1:3001" "API"
wait_for_url "http://127.0.0.1:4173" "Web"

cd "$WEB_ROOT"
npx playwright test --config playwright.config.cjs "$@"

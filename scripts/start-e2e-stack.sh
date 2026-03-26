#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
WEB_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$WEB_ROOT/../.." && pwd)"
API_ROOT="$REPO_ROOT/apps/api"

API_PID=""
WEB_PID=""

cleanup() {
  if [[ -n "$WEB_PID" ]] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill "$WEB_PID" 2>/dev/null || true
  fi
  if [[ -n "$API_PID" ]] && kill -0 "$API_PID" 2>/dev/null; then
    kill "$API_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

wait_for_url() {
  local url="$1"
  local name="$2"
  local attempts="${3:-120}"

  for ((i=1; i<=attempts; i++)); do
    if curl -s -o /dev/null "$url"; then
      return 0
    fi
    sleep 1
  done

  echo "[e2e] ${name} 启动超时: ${url}" >&2
  return 1
}

echo "[e2e] 启动 API..."
(
  cd "$API_ROOT"
  npm run build
  npm run start
) &
API_PID=$!

wait_for_url "http://127.0.0.1:3001/api/lists" "API"

echo "[e2e] 启动 Web..."
(
  cd "$WEB_ROOT"
  npm run dev -- --host 127.0.0.1 --port 4173
) &
WEB_PID=$!

wait_for_url "http://127.0.0.1:4173" "Web"

while true; do
  if ! kill -0 "$API_PID" 2>/dev/null; then
    wait "$API_PID"
    exit $?
  fi
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    wait "$WEB_PID"
    exit $?
  fi
  sleep 1
done

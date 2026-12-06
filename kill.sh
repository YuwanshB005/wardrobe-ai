#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
runtime_dir="$PWD/.wardrobe-ai"
port_file="$runtime_dir/app.port"
project_id="$(printf '%s' "$PWD" | shasum | cut -c1-12)"
database_name="wardrobe-ai-db-$project_id"
session_name="wardrobe-ai-$project_id"

if [[ -f "$port_file" ]]; then
  port="$(cat "$port_file")"
  listener_pid="$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null | head -n 1 || true)"
  if [[ -n "$listener_pid" ]] && \
     [[ "$(lsof -a -p "$listener_pid" -d cwd -Fn 2>/dev/null)" == *"n$PWD"* ]]; then
    kill "$listener_pid"
    echo 'Stopped Wardrobe AI.'
  fi
fi

if [[ "$(screen -ls 2>/dev/null || true)" == *".$session_name"* ]]; then
  screen -S "$session_name" -X quit
fi

if [[ -f "$port_file" ]]; then
  for attempt in {1..20}; do
    if ! lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
      break
    fi
    sleep 0.25
  done
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Port $port is still in use; check the running process." >&2
    exit 1
  fi
  rm "$port_file"
fi

if [[ -f "$runtime_dir/managed-db" ]] && docker container inspect "$database_name" >/dev/null 2>&1; then
  docker stop "$database_name" >/dev/null
  echo 'Stopped local PostgreSQL.'
fi

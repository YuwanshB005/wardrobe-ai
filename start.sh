#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
runtime_dir="$PWD/.wardrobe-ai"
log_file="$runtime_dir/app.log"
port_file="$runtime_dir/app.port"
project_id="$(printf '%s' "$PWD" | shasum | cut -c1-12)"
database_name="wardrobe-ai-db-$project_id"
session_name="wardrobe-ai-$project_id"
mkdir -p "$runtime_dir"

if ! command -v node >/dev/null 2>&1 || \
   ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)'; then
  if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
    source "$HOME/.nvm/nvm.sh"
    nvm use 22 >/dev/null
  fi
fi
for command_name in node npm docker curl openssl lsof screen; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    echo "Missing required command: $command_name" >&2
    exit 1
  fi
done
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)'; then
  echo 'Node.js 20 or newer is required.' >&2
  exit 1
fi

if [[ "$(screen -ls 2>/dev/null || true)" == *".$session_name"* ]]; then
  echo "Wardrobe AI is already running at http://127.0.0.1:$(cat "$port_file")"
  exit 0
fi
rm -f "$port_file"

if [[ ! -f .env && ! -f .env.local ]]; then
  if ! docker info >/dev/null 2>&1; then
    echo 'Start Docker before running this script.' >&2
    exit 1
  fi
  if docker container inspect "$database_name" >/dev/null 2>&1; then
    echo "Found $database_name without its .env.local credentials. Restore them before starting." >&2
    exit 1
  fi

  database_password="$(openssl rand -hex 24)"
  jwt_secret="$(openssl rand -hex 32)"
  docker run -d --name "$database_name" \
    -p 127.0.0.1::5432 \
    -e POSTGRES_USER=wardrobe \
    -e POSTGRES_PASSWORD="$database_password" \
    -e POSTGRES_DB=wardrobe \
    postgres:16-alpine >/dev/null
  published_port="$(docker port "$database_name" 5432/tcp)"
  database_port="${published_port##*:}"
  cat > .env.local <<ENV
DATABASE_URL="postgresql://wardrobe:${database_password}@127.0.0.1:${database_port}/wardrobe?schema=public"
JWT_SECRET="${jwt_secret}"
ENV
  touch "$runtime_dir/managed-db"
  chmod 600 .env.local
fi

if [[ -f "$runtime_dir/managed-db" ]]; then
  if [[ ! -f .env.local ]]; then
    echo 'The managed database needs its .env.local file.' >&2
    exit 1
  fi
  if ! docker info >/dev/null 2>&1; then
    echo 'Start Docker before running this script.' >&2
    exit 1
  fi
  docker start "$database_name" >/dev/null
  published_port="$(docker port "$database_name" 5432/tcp)"
  database_port="${published_port##*:}"
  source .env.local
  if [[ ! "${DATABASE_URL:-}" =~ ^(postgresql://[^[:space:]]+@127\.0\.0\.1:)[0-9]+(/.*)$ ]]; then
    echo 'The managed DATABASE_URL in .env.local has an unexpected format.' >&2
    exit 1
  fi
  DATABASE_URL="${BASH_REMATCH[1]}${database_port}${BASH_REMATCH[2]}"
  awk -v url="$DATABASE_URL" '
    /^DATABASE_URL=/ { print "DATABASE_URL=\"" url "\""; next }
    { print }
  ' .env.local > "$runtime_dir/env.tmp"
  mv "$runtime_dir/env.tmp" .env.local
  chmod 600 .env.local
  for attempt in {1..30}; do
    if docker exec "$database_name" pg_isready -U wardrobe -d wardrobe >/dev/null 2>&1; then
      break
    fi
    if [[ "$attempt" -eq 30 ]]; then
      echo 'PostgreSQL did not become ready.' >&2
      exit 1
    fi
    sleep 1
  done
fi

if [[ -f .env ]]; then
  set -a
  source .env
  set +a
fi
if [[ -f .env.local ]]; then
  set -a
  source .env.local
  set +a
fi
if [[ -z "${DATABASE_URL:-}" || -z "${JWT_SECRET:-}" ]]; then
  echo 'Set DATABASE_URL and JWT_SECRET in .env or .env.local.' >&2
  exit 1
fi

if ! npm ls --depth=0 >/dev/null 2>&1; then
  npm ci
fi
npx prisma generate
if [[ -f "$runtime_dir/managed-db" ]]; then
  npx prisma db push
fi

port="${PORT:-3000}"
for attempt in {1..20}; do
  if ! lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    break
  fi
  if [[ -n "${PORT:-}" || "$attempt" -eq 20 ]]; then
    echo "Port $port is already in use." >&2
    exit 1
  fi
  port=$((port + 1))
done
WARDROBE_LOG="$log_file" screen -dmS "$session_name" /bin/bash -c \
  'exec "$@" > "$WARDROBE_LOG" 2>&1' bash \
  "$(command -v node)" "$PWD/node_modules/next/dist/bin/next" dev -H 127.0.0.1 -p "$port"
echo "$port" > "$port_file"
for attempt in {1..60}; do
  if [[ "$(screen -ls 2>/dev/null || true)" == *".$session_name"* ]] && \
     curl -fsS "http://127.0.0.1:$port" >/dev/null 2>&1; then
    echo "Wardrobe AI is running at http://127.0.0.1:$port"
    echo "Logs: $log_file"
    exit 0
  fi
  if [[ "$(screen -ls 2>/dev/null || true)" != *".$session_name"* ]]; then
    break
  fi
  sleep 1
done

echo "Wardrobe AI did not start. Check $log_file" >&2
cat "$log_file" >&2
screen -S "$session_name" -X quit 2>/dev/null || true
rm -f "$port_file"
exit 1

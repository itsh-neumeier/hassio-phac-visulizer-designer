#!/usr/bin/with-contenv bashio
set -euo pipefail

export PYTHONUNBUFFERED=1
export PORT="${PORT:-8099}"
export LOG_LEVEL

LOG_LEVEL="$(bashio::config 'log_level')"

python3 /opt/phac-designer/app/server.py

#!/usr/bin/env bash
set -euo pipefail

git pull origin main
docker compose up -d --build
docker compose ps

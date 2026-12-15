#!/bin/sh
# dorong.sh — git push memakai GH_TOKEN dari Secrets/env, tanpa menaruh token di URL atau berkas.
# Pakai dari root repo:  sh scripts/dorong.sh origin main
set -e
if [ -z "$GH_TOKEN" ]; then
  echo "X  GH_TOKEN belum diisi di Secrets Freebuff." >&2
  exit 1
fi
exec git -c credential.helper='!f() { echo username=x-access-token; echo "password=${GH_TOKEN}"; }; f' push "$@"

#!/bin/sh
# dorong.sh — git push memakai GH_TOKEN dari Secrets/env, tanpa menaruh token di URL atau berkas.
# Pakai dari root repo:  sh scripts/dorong.sh
# Tanpa argumen: mendorong branch yang sedang aktif ke main (aman untuk branch freebuff/<id>).
# Boleh beri argumen git push sendiri, misalnya: sh scripts/dorong.sh origin HEAD:main
set -e
if [ -z "$GH_TOKEN" ]; then
  echo "X  GH_TOKEN belum diisi di Secrets Freebuff." >&2
  exit 1
fi
if [ "$#" -eq 0 ]; then
  set -- origin HEAD:main
fi
exec git -c credential.helper='!f() { echo username=x-access-token; echo "password=${GH_TOKEN}"; }; f' push "$@"

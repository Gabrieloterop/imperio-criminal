#!/bin/bash
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp dist/* windows/* tests/*.cjs tests/*.py "$tmp/"
cd "$tmp"
for t in pruebas.cjs pruebas_legado.cjs pruebas_equipo.cjs pruebas_pwa.cjs; do node "$t"; done
python pruebas_servidor.py
if [[ "${1:-}" == largo ]]; then node prueba_siglo.cjs; fi

#!/bin/sh
# Monta a pasta "dist" só com o que o site precisa (sem sql/, docs/ e README).
# No Cloudflare Pages: Build command = sh build.sh · Build output directory = dist
set -e
rm -rf dist
mkdir -p dist
cp index.html admin.html barbeiro.html termos.html privacidade.html robots.txt _headers dist/
cp -r assets dist/
echo "dist pronto:"; ls dist

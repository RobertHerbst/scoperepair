#!/bin/sh
# Builds the prototype (hub + variants 01/02) for /varianten/ and copies it into the Next.js
# public folder. Images come from the site's own /img, so they are not copied.
set -e
cd "$(dirname "$0")/.."
PROTO_BASE=/varianten python3 build.py
rm -rf ../public/varianten
mkdir -p ../public/varianten
cp -r site/index.html site/mobile.html site/preloader.html site/static site/v1 site/v2 ../public/varianten/
echo "published to public/varianten"

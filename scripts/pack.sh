#!/usr/bin/env bash
# Packs build/onthisdevice.tar.gz with the one top folder that Nextcloud expects.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf build
mkdir -p build/onthisdevice
cp -R appinfo css img js l10n lib LICENSE CHANGELOG.md build/onthisdevice/
rm build/onthisdevice/js/*.map
tar -C build --owner=0 --group=0 -czf build/onthisdevice.tar.gz onthisdevice
tar -tzf build/onthisdevice.tar.gz

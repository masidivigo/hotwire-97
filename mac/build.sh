#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 mac/desktop.py
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
base="$work/Hotwire 97.app/Contents"
mkdir -p "$base/MacOS" "$base/Resources"
cp Hotwire97-Mac.html LICENSE "$base/Resources/"
cat >"$base/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Hotwire 97</string>
<key>CFBundleIdentifier</key><string>it.masidivigo.hotwire97.mac</string>
<key>CFBundleExecutable</key><string>Hotwire97</string>
<key>CFBundleIconFile</key><string>Game.icns</string>
<key>CFBundleShortVersionString</key><string>0.15.0</string>
<key>CFBundleVersion</key><string>17</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>NSHighResolutionCapable</key><true/>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>NSHumanReadableCopyright</key><string>Hotwire 97 · GPL-3.0-only</string>
</dict></plist>
PLIST
for arch in arm64 x86_64; do
  xcrun swiftc -swift-version 5 -O -target "$arch-apple-macosx12.0" mac/main.swift -o "$work/$arch"
done
lipo -create "$work/arm64" "$work/x86_64" -output "$base/MacOS/Hotwire97"
lipo "$base/MacOS/Hotwire97" -verify_arch arm64 x86_64
swift mac/icon.swift
mkdir "$work/Game.iconset"
for n in 16 32 128 256 512; do
  sips -z "$n" "$n" icon.png --out "$work/Game.iconset/icon_${n}x${n}.png" >/dev/null
  sips -z $((2*n)) $((2*n)) icon.png --out "$work/Game.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns "$work/Game.iconset" -o "$base/Resources/Game.icns"
codesign --force --sign - "$work/Hotwire 97.app"
codesign --verify --strict "$work/Hotwire 97.app"
ditto -c -k --keepParent "$work/Hotwire 97.app" Hotwire97-Mac.zip
if [[ "${1:-}" == --smoke ]]; then "$base/MacOS/Hotwire97" --smoke; fi

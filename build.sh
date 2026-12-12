#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
BT=${BT:-"${ANDROID_HOME}/build-tools/35.0.0"}
API=${API:-"${ANDROID_HOME}/platforms/android-35/android.jar"}
KEY=${KEY:-"$HOME/.android/hotwire97-alpha.p12"}
export HW_PASS=${HW_PASS:-android}
mkdir -p "$(dirname "$KEY")"
if [[ ! -f "$KEY" ]]; then
 keytool -genkeypair -alias hotwire -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Hotwire 97 Alpha" -keystore "$KEY" -storetype PKCS12 -storepass:env HW_PASS
fi
D=$(mktemp -d)
trap 'rm -rf "$D"' EXIT
mkdir "$D/classes"
mkdir "$D/assets"
cp assets/index.html "$D/assets/"
cp LICENSE "$D/assets/LICENSE.txt"
"$BT/aapt2" compile --dir res -o "$D/res.zip"
"$BT/aapt2" link -I "$API" -A "$D/assets" --manifest AndroidManifest.xml -o "$D/app.apk" "$D/res.zip"
if [[ -n "${ECJ:-}" ]]; then
 java -jar "$ECJ" -proc:none -1.8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$D/classes" src/*.java
else
 javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$D/classes" src/*.java
fi
"$BT/d8" --min-api 26 --lib "$API" --output "$D" $(find "$D/classes" -name '*.class')
(cd "$D" && zip -q app.apk classes.dex)
"$BT/zipalign" -f 4 "$D/app.apk" "$D/aligned.apk"
OUT=Hotwire97-Alpha-03.1.apk
"$BT/apksigner" sign --ks "$KEY" --ks-pass env:HW_PASS --out "$OUT" "$D/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT"
"$BT/zipalign" -c 4 "$OUT"

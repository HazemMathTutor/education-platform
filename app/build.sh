#!/bin/bash
set -e
SDK=/home/sandbox/sdk
BT=$SDK/bt/android-14
PLAT=$SDK/platform/android-36/android.jar
JAVA=$SDK/jdk-17.0.21.1+2/bin
cd /home/sandbox/app
rm -rf out && mkdir -p out/gen out/classes out/dex
$BT/aapt2 compile --dir res -o out/res.zip
$BT/aapt2 link -o out/base.apk --manifest AndroidManifest.xml -I $PLAT \
  --java out/gen --min-sdk-version 21 --target-sdk-version 34 out/res.zip
$JAVA/javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath $PLAT -classpath $PLAT \
  -d out/classes $(find src out/gen -name '*.java')
$BT/d8 --lib $PLAT --min-api 21 --output out/dex $(find out/classes -name '*.class')
python3 - <<'PY'
import zipfile, shutil
shutil.copy('out/base.apk','out/unsigned.apk')
with zipfile.ZipFile('out/unsigned.apk','a',zipfile.ZIP_DEFLATED) as z:
    z.write('out/dex/classes.dex','classes.dex')
print("dex added")
PY
$BT/zipalign -f 4 out/unsigned.apk out/aligned.apk
# The signing key is NOT in this repo. Put keystore.jks next to this script and
# export its password before building; without it the build stops here.
: "${KEYSTORE_PASS:?set KEYSTORE_PASS to the keystore password}"
$BT/apksigner sign --ks keystore.jks --ks-pass env:KEYSTORE_PASS --key-pass env:KEYSTORE_PASS \
  --out HazemAdmin.apk out/aligned.apk
$BT/apksigner verify --print-certs HazemAdmin.apk | head -5
ls -l HazemAdmin.apk

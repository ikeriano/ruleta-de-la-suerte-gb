#!/bin/bash
# build_apk.sh -> apk/RuletaDeLaSuerte-1.2-PRUEBA.apk (base: APK v1.1, www nuevo, versionCode 3, clave ruleta-gb)
set -e; R=/workspace/ruleta_wof_roblox; T=/home/box/tools/android-14; export PATH=/home/box/tools/jdk-17.0.21+9/bin:$PATH
cd $R/apk; rm -f un.apk al.apk
python3 - <<'PY'
import zipfile, os
src='/workspace/_bak/ruleta_v11/RuletaDeLaSuerte-1.1.apk'; www='/workspace/ruleta_wof_roblox/src/www'
zi=zipfile.ZipFile(src); zo=zipfile.ZipFile('un.apk','w')
for it in zi.infolist():
    n=it.filename
    if n.startswith('META-INF/') or n.startswith('assets/www/'): continue
    data=open('AndroidManifest.xml','rb').read() if n=='AndroidManifest.xml' else zi.read(n)
    ni=zipfile.ZipInfo(n, date_time=it.date_time); ni.compress_type=it.compress_type; ni.external_attr=it.external_attr; zo.writestr(ni, data)
for root,_,fs in os.walk(www):
    for f in sorted(fs):
        p=os.path.join(root,f); n='assets/www/'+os.path.relpath(p,www)
        ct=zipfile.ZIP_STORED if f.endswith(('.mp3','.png','.jpg')) else zipfile.ZIP_DEFLATED
        zo.write(p, n, compress_type=ct)
zo.close()
PY
$T/zipalign -p -f 4 un.apk al.apk
set -a; . /workspace/_keys/ruleta-gb.env; set +a
$T/apksigner sign --ks /workspace/_keys/ruleta-gb.jks --ks-pass env:RULETA_STOREPASS --ks-key-alias "$RULETA_KEY_ALIAS" --out RuletaDeLaSuerte-1.2-PRUEBA.apk al.apk
unset RULETA_STOREPASS; rm -f un.apk al.apk RuletaDeLaSuerte-1.2-PRUEBA.apk.idsig
$T/apksigner verify --print-certs RuletaDeLaSuerte-1.2-PRUEBA.apk | rg "DN|SHA-256"; $T/aapt dump badging RuletaDeLaSuerte-1.2-PRUEBA.apk | head -1; ls -la RuletaDeLaSuerte-1.2-PRUEBA.apk

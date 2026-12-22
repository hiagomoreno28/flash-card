#!/usr/bin/env bash
# Gera saida/flashcards-sem-assinatura.apk. Precisa do SDK do Android em ANDROID_HOME e de Java 17.
set -euo pipefail
cd "$(dirname "$0")"
VERSAO=$(cat versao.txt)
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[4-9]* | grep -v rc | sort -V | tail -1)
JAR=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf saida && mkdir -p saida/{web,gen,cls,res}
cp ../index.html ../*.woff2 ../icone-*.png ../manifest.webmanifest saida/web/
cp -r res/. saida/res/ && mkdir -p saida/res/drawable-nodpi && cp ../icone-512.png saida/res/drawable-nodpi/icone.png
"$BT/aapt2" compile --dir saida/res -o saida/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A saida/web --java saida/gen --auto-add-overlay \
  --min-sdk-version 26 --target-sdk-version 34 --version-code "$VERSAO" --version-name "1.$VERSAO" -o saida/base.apk saida/res.zip
javac -nowarn --release 17 -cp "$JAR" -d saida/cls src/*.java $(find saida/gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output saida $(find saida/cls -name '*.class')
(cd saida && zip -qj base.apk classes.dex)
"$BT/zipalign" -f -p 4 saida/base.apk saida/flashcards-sem-assinatura.apk
ls -l saida/*.apk

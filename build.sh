#!/bin/sh
set -eu
cd "$(dirname "$0")"
app=dist/Yuli.app/Contents
dest="$app/Resources/Yuli"
mkdir -p "$app/MacOS" "$dest"
cp Info.plist "$app/"
if test -f Yuli.icns; then cp Yuli.icns "$app/Resources/"; fi
cp game.py "$dest/"
cp -R public "$dest/"
clang launch.c -o "$app/MacOS/Yuli"
clang++ -O2 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib listen.cpp -lwhisper -lggml -o "$dest/listen"
codesign --force --sign - "$dest/listen"
codesign --force --sign - dist/Yuli.app
codesign --verify --deep --strict dist/Yuli.app

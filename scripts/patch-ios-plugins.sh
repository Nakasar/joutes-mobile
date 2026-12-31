#!/usr/bin/env bash
#
# Rend public le point d'entrée Swift de `tauri-plugin-notifications` 0.4.
#
# Depuis Xcode 27, une fonction `@_cdecl` qui n'est pas `public` n'est plus
# exportée d'un build de production : l'édition de liens échoue alors sur
# `_init_plugin_notification`. Le correctif du plugin n'existe que dans les
# préversions 0.5 ; ce script applique la même retouche d'un mot à la source
# que Cargo a téléchargée.
#
# À supprimer, avec son étape dans `mobile-build.yml`, au passage du plugin en
# 0.5 : le script échoue de lui-même s'il ne reconnaît plus la source.
set -euo pipefail

CRATE="tauri-plugin-notifications"

(cd src-tauri && cargo fetch --locked)

VERSION=$(awk -v name="\"$CRATE\"" '$1 == "name" { found = ($3 == name) } found && $1 == "version" { gsub(/"/, "", $3); print $3; exit }' src-tauri/Cargo.lock)
SOURCE=$(find "${CARGO_HOME:-$HOME/.cargo}/registry/src" -path "*/$CRATE-$VERSION/ios/Sources/NotificationPlugin.swift" | head -n 1)

if [ -z "$SOURCE" ]; then
  echo "patch-ios-plugins: source de $CRATE $VERSION introuvable." >&2
  exit 1
fi

# `perl` et non `sed -i`, dont la syntaxe diffère entre macOS et Linux.
perl -0pi -e 's/(\@_cdecl\("init_plugin_notification"\)\n)func /$1public func /' "$SOURCE"

if ! grep -A1 '@_cdecl("init_plugin_notification")' "$SOURCE" | grep -q '^public func '; then
  echo "patch-ios-plugins: point d'entrée de $CRATE $VERSION non reconnu." >&2
  exit 1
fi

echo "patch-ios-plugins: point d'entrée public dans $CRATE $VERSION."

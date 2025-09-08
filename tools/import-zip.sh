#!/usr/bin/env bash
set -euo pipefail

ZIP_PATH=${1:-}
SITE_DIR="$(cd "$(dirname "$0")"/.. && pwd)/site"
TMP_DIR="$(mktemp -d)"

if [[ -z "$ZIP_PATH" ]]; then
  echo "Usage: npm run import -- /absolute/path/to/site.zip" >&2
  exit 1
fi

if [[ ! -f "$ZIP_PATH" ]]; then
  echo "File not found: $ZIP_PATH" >&2
  exit 1
fi

echo "Clearing existing site directory: $SITE_DIR"
rm -rf "$SITE_DIR"
mkdir -p "$SITE_DIR"

echo "Unzipping into temporary dir: $TMP_DIR"
unzip -q "$ZIP_PATH" -d "$TMP_DIR"

# If the ZIP contains a single top-level folder, move its contents up
TOP_ENTRIES=("$TMP_DIR"/*)
if [[ ${#TOP_ENTRIES[@]} -eq 1 && -d "${TOP_ENTRIES[0]}" ]]; then
  mv "${TOP_ENTRIES[0]}"/* "$SITE_DIR" || true
else
  mv "$TMP_DIR"/* "$SITE_DIR" || true
fi

echo "Imported site to: $SITE_DIR"


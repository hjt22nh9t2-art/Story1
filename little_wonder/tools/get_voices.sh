#!/usr/bin/env bash
# Lädt die verwendeten (kommerziell freigegebenen) Piper-Stimmen nach voices/
set -e; cd "$(dirname "$0")/.."; mkdir -p voices
for v in de-thorsten-low de-kerstin-low en-us-libritts-high; do
  [ -f voices/$v/$v.onnx ] && continue
  curl -sfL https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-$v.tar.gz | (mkdir -p voices/$v && tar xz -C voices/$v)
done; echo ok

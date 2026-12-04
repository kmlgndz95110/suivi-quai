#!/usr/bin/env bash
# Installe le moteur de voix off (Kokoro TTS, voix française ff_siwis) — une seule fois.
set -euo pipefail
cd "$(dirname "$0")/.."
pip install -q kokoro-onnx soundfile
mkdir -p .models
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f .models/kokoro-v1.0.int8.onnx ] || curl -fsSL -o .models/kokoro-v1.0.int8.onnx "$base/kokoro-v1.0.int8.onnx"
[ -f .models/voices-v1.0.bin ] || curl -fsSL -o .models/voices-v1.0.bin "$base/voices-v1.0.bin"
echo "✓ Voix off prête (.models/)"

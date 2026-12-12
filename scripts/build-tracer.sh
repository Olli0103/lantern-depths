#!/bin/sh
set -eu
# Rebuild with the pip ziglang==0.13.0 distribution. No compiler needed at runtime.
python -m ziglang c++ -target wasm32-freestanding -O3 -ffast-math -fno-exceptions -fno-rtti -nostdlib -Wl,--no-entry -Wl,--export=init -Wl,--export=geometry -Wl,--export=settings -Wl,--export=render -Wl,--export-memory -Wl,--strip-all src/depth/tracer.cpp -o public/lantern.wasm

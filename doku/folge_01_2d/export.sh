#!/usr/bin/env bash
# Endmontage Folge 1: stummes Video + Mischung -> folge_01_2d.mp4 (1080x1920, 30 fps, H.264 + AAC)
set -euo pipefail
cd "$(dirname "$0")"
D=123.5
# Master: feste Verstärkung + Limiter (kein dynamisches loudnorm) -> ca. -14 LUFS, max. -1.5 dBTP
ffmpeg -y -hide_banner -loglevel error -i roh/mix.wav \
  -af "volume=0.3dB,alimiter=limit=0.83:attack=3:release=60:level=false,aresample=48000" \
  -c:a pcm_s16le roh/master.wav
ffmpeg -y -hide_banner -loglevel error -i roh/video_stumm.mp4 -i roh/master.wav \
  -map 0:v -map 1:a -vf "noise=c0s=2:c0f=t,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -r 30 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $D folge_01_2d.mp4
ffmpeg -hide_banner -nostats -i folge_01_2d.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:" || true

#!/bin/bash
# Finaler Export GRENZWALD Folge 3: Bild + Ton (Mastering auf ca. -14 LUFS / -1,5 dBTP) -> grenzwald_folge_03.mp4
set -e
cd "$(dirname "$0")"
ffmpeg -hide_banner -loglevel error -y -i roh/mix.wav \
  -af "afade=t=in:d=0.015,volume=4.6dB,aresample=192000,alimiter=limit=0.84:level=false:attack=0.5:release=60,aresample=48000" roh/master.wav
ffmpeg -hide_banner -loglevel error -y -i roh/video_stumm.mp4 -i roh/master.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -r 30 -profile:v high -level 4.2 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest grenzwald_folge_03.mp4
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of compact grenzwald_folge_03.mp4
ffmpeg -hide_banner -i grenzwald_folge_03.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

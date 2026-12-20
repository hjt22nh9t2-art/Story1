#!/bin/bash
# Finaler Export: Bild (Filmkorn) + Ton (Mastering ≈ −14 LUFS / −1,5 dBTP) -> siegmund60_doku.mp4
set -e
cd "$(dirname "$0")"
ffmpeg -hide_banner -loglevel error -y -i roh/mix.wav \
  -af "volume=5.0dB,aresample=192000,alimiter=limit=0.72:level=false:attack=0.5:release=60,aresample=48000" roh/master.wav
# Zwei-Pass bei 5 Mbit/s (Filmkorn würde bei CRF die Datei auf > 250 MB aufblähen)
VF="noise=c0s=3:c0f=t"
ffmpeg -hide_banner -loglevel error -y -i roh/video_stumm.mp4 -vf "$VF" -c:v libx264 -preset slow -b:v 5000k -maxrate 8000k -bufsize 10000k \
  -pix_fmt yuv420p -r 30 -pass 1 -passlogfile roh/x264 -an -f null /dev/null
ffmpeg -hide_banner -loglevel error -y -i roh/video_stumm.mp4 -i roh/master.wav -map 0:v -map 1:a \
  -vf "$VF" -c:v libx264 -preset slow -b:v 5000k -maxrate 8000k -bufsize 10000k -pix_fmt yuv420p -r 30 -pass 2 -passlogfile roh/x264 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $(python3 -c "import importlib.util as u;s=u.spec_from_file_location(\"r\",\"render.py\");m=u.module_from_spec(s);s.loader.exec_module(m);print(m.DUR)") siegmund60_doku.mp4
rm -f roh/x264*
ffprobe -v error -show_entries format=duration,size -of compact siegmund60_doku.mp4
ffmpeg -hide_banner -i siegmund60_doku.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
# Harte Längenprüfung (Vorgabe: 60–65 s)
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 siegmund60_doku.mp4)
python3 -c "import sys; l=float('$LEN'); print(f'Länge: {l:.2f} s'); sys.exit(0 if 60.0 <= l <= 65.0 else 1)" || { echo "FEHLER: Video nicht zwischen 60 und 65 s"; exit 1; }

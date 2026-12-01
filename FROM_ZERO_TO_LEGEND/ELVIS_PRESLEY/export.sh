#!/bin/bash
# Final export: silent video (remotion/out/video_silent.mp4) + mix (audio/mix.wav)
#   -> final_video/ELVIS_PRESLEY_LIFE_STORY_FINAL.mp4
# Format like BOXCLUB: 1080x1920, 30 fps, H.264 CRF 18, AAC 256 kbit/s, 48 kHz, +faststart.
# Mastering: two-pass loudnorm to -14 LUFS, true peak <= -1.5 dBTP.
set -e
cd "$(dirname "$0")"
mkdir -p final_video
M=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$M" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -hide_banner -loglevel error -y -i audio/mix.wav \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:$mi:linear=true:print_format=none,alimiter=limit=0.76:level=false,aresample=48000" audio/master.wav
ffmpeg -hide_banner -loglevel error -y -i remotion/out/video_silent.mp4 -i audio/master.wav -map 0:v -map 1:a \
  -c:v libx264 -profile:v high -preset medium -crf 18 -r 30 -pix_fmt yuv420p \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart -t 97.5 final_video/ELVIS_PRESLEY_LIFE_STORY_FINAL.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact final_video/ELVIS_PRESLEY_LIFE_STORY_FINAL.mp4
ffmpeg -hide_banner -i final_video/ELVIS_PRESLEY_LIFE_STORY_FINAL.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

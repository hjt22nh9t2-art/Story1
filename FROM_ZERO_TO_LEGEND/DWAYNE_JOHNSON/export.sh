#!/bin/bash
# Final export: silent video (scenes/roh/video_silent.mp4) + mix (audio/mix.wav) -> final_video/DWAYNE_JOHNSON_LIFE_STORY_FINAL.mp4
# 1080x1920, 30 fps, H.264 High CRF 17, AAC 256 kbit/s; two-pass loudnorm -14 LUFS, true peak <= -1.5 dBTP; light film grain as in MJ.
set -e
cd "$(dirname "$0")"
mkdir -p final_video
M=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$M" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -hide_banner -loglevel error -y -i audio/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:$mi:linear=true:print_format=none,alimiter=limit=0.84:level=false,aresample=48000" audio/master.wav
ffmpeg -hide_banner -loglevel error -y -i scenes/roh/video_silent.mp4 -i audio/master.wav -map 0:v -map 1:a \
  -vf "noise=c0s=2:c0f=t,format=yuv420p" -c:v libx264 -profile:v high -preset medium -crf 17 -r 30 \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart -t 94 final_video/DWAYNE_JOHNSON_LIFE_STORY_FINAL.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact final_video/DWAYNE_JOHNSON_LIFE_STORY_FINAL.mp4
ffmpeg -hide_banner -i final_video/DWAYNE_JOHNSON_LIFE_STORY_FINAL.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

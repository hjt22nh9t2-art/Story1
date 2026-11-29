#!/bin/bash
# Final export: silent video (scenes/roh/video_silent.mp4) + mix (audio/mix.wav) -> final_video/CRISTIANO_RONALDO_LIFE_STORY_FINAL.mp4
# Mastering: -14 LUFS (TikTok/Reels), true peak <= -1.5 dBTP, light film grain, H.264 High, 30 fps, 1080x1920
set -e
cd "$(dirname "$0")"
mkdir -p final_video
ffmpeg -hide_banner -loglevel error -y -i audio/mix.wav \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:print_format=none,aresample=48000" audio/master.wav
ffmpeg -hide_banner -loglevel error -y -i scenes/roh/video_silent.mp4 -i audio/master.wav -map 0:v -map 1:a \
  -vf "noise=c0s=2:c0f=t,format=yuv420p" -c:v libx264 -profile:v high -preset medium -crf 18 -r 30 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 89 final_video/CRISTIANO_RONALDO_LIFE_STORY_FINAL.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact final_video/CRISTIANO_RONALDO_LIFE_STORY_FINAL.mp4
ffmpeg -hide_banner -i final_video/CRISTIANO_RONALDO_LIFE_STORY_FINAL.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

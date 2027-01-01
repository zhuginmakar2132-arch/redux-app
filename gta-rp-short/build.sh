#!/bin/bash
# ./build.sh ep2 name  -> epN/epN_name.mp4. PY is a Python with numpy and scipy.
set -e; cd "$(dirname "$0")"; export EP=$1; O=$EP/out F=$EP/${EP##*/}_$2.mp4
node render.js video > /dev/null; ${PY:-python3} audio.py $EP
ffmpeg -v error -y -i $O/video.mp4 -i $O/audio.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 44100 -c:a aac -b:a 192k -movflags +faststart $F
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact $F
ffmpeg -hide_banner -i $F -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2

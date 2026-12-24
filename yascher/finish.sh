#!/bin/bash
# ./finish.sh ep1 name : joins the rendered segments with the soundtrack at -14 LUFS
cd "$(dirname "$0")"; ls $PWD/$1/out/seg/s_?????.mp4 | sed "s/.*/file '&'/" > $1/out/seg.txt
ffmpeg -v error -y -f concat -safe 0 -i $1/out/seg.txt -i $1/out/audio.wav -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:v libx264 -preset fast -crf 21 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $1/$2.mp4

#!/bin/bash
# ./sheet.sh ep1 out.png t1 t2 ... : preview frames in 3 processes, tiled into one image
ep=$1; out=$2; shift 2; rm -f $ep/preview/*.png; a=("$@"); n=${#a[@]}; k=$(( (n+2)/3 ))
for ((i=0;i<n;i+=k)); do EP=$ep timeout 100 node render.js preview "${a[@]:i:k}" & done; wait
python3 - $ep $out <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/preview/*.png'),key=lambda p:float(p.split('_')[-1][:-4])); c=6; w,h=330,587
s=Image.new('RGB',(c*w,-(-len(f)//c)*h))
for i,p in enumerate(f): s.paste(Image.open(p).convert('RGB').resize((w-4,h-4)),(i%c*w,i//c*h))
s.save(sys.argv[2]); print(len(f),'frames')
P

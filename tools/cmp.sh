#!/bin/bash
# cmp.sh <shotsdir> <outdir> K09 K10 ... -> lado a lado (referencia | juego) y superposición 50 %
S=$1; O=$2; shift 2; mkdir -p $O; F=$(fc-match -f '%{file}' 'DejaVu Sans:bold')
for k in "$@"; do r=$(ls keyframes/${k#K}_*.jpg | head -1)
  ffmpeg -v error -y -i "$r" -i $S/juego_$k.png -filter_complex "[0]scale=854:480,drawtext=fontfile=$F:text='TU VÍDEO $k':x=10:y=h-40:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=6[a];[1]scale=854:480,drawtext=fontfile=$F:text='JUEGO v1.2 $k':x=10:y=h-40:fontsize=24:fontcolor=yellow:box=1:boxcolor=black@0.7:boxborderw=6[b];[a][b]hstack" -q:v 3 $O/${k}_lado.jpg
  ffmpeg -v error -y -i "$r" -i $S/juego_$k.png -filter_complex "[0]scale=854:480,format=rgba[a];[1]scale=854:480,format=rgba[b];[a][b]blend=all_mode=normal:all_opacity=0.5,drawtext=fontfile=$F:text='$k superpuesto 50 por ciento':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=6" -q:v 3 $O/${k}_overlay.jpg
done

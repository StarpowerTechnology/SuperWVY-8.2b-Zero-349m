#!/bin/sh
# frames + voice + the model's tune -> SuperWVY-v1.mp4. The tune ducks under the voice.
cd "$(dirname "$0")/build"
ffmpeg -y -v error -framerate 30 -i frames/f%05d.jpg -i voice.wav -i music.wav -filter_complex "[1]volume=1.5,asplit[v][k];[2]volume=.55[m];[m][k]sidechaincompress=threshold=.03:ratio=6:attack=40:release=500[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,afade=t=out:st=118.4:d=1.4[a]" -map 0:v -map "[a]" -c:v libx264 -preset fast -crf 26 -maxrate 7M -bufsize 14M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart ../SuperWVY-v1.mp4

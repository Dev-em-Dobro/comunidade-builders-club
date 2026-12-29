#!/usr/bin/env bash
# F159 — capa do Kit Edição Pronta: trechos de um vídeo nosso editado com IA.
# Uso: bash scripts/capas-materiais/kit-edicao-pronta.sh   (precisa de ffmpeg)
# Esquerda: abertura do vídeo. Direita: corte de pausas, em câmera lenta (cima)
# e título animado → tópicos (baixo). Sem áudio, em loop.
set -euo pipefail
raiz="$(cd "$(dirname "$0")/../.." && pwd)"
fonte="$raiz/public/materiais/edicao-rapida-exemplo-video-vertical.mp4"
saida="$raiz/public/capas-materiais"

trecho() { echo "trim=$1:$2,setpts=PTS-STARTPTS"; }
ondas="crop=860:430:68:446,scale=692:346:flags=lanczos,setsar=1"
janela="crop=890:445:60:398,scale=692:346:flags=lanczos,setsar=1"

ffmpeg -y -loglevel error -t 26 -i "$fonte" -filter_complex "
[0:v]fps=30,split=4[a][b][d][e];
[a]$(trecho 0.25 6.45),crop=1080:1350:0:210,scale=568:710:flags=lanczos,setsar=1,crop=568:704[esq];
[b]trim=7.8:11.0,setpts=(PTS-STARTPTS)*1.9375,fps=30,$ondas[cima];
[d]$(trecho 11.9 15.0),$janela[b1];
[e]$(trecho 17.8 20.9),$janela[b2];
[b1][b2]concat=n=2:v=1[baixo];
color=0x0b0b12:s=1280x720:r=30:d=6.2[f];
[f][esq]overlay=8:8[x];
[x][cima]overlay=580:8[y];
[y][baixo]overlay=580:366,scale=960:540:flags=lanczos,format=yuv420p[out]
" -map "[out]" -t 6.2 -c:v libx264 -preset slow -crf 25 -an -movflags +faststart \
  "$saida/kit-edicao-pronta-v2.mp4"

# Pôster (carregando ou com "reduzir movimento"): quadro com o título e as ondas.
ffmpeg -y -loglevel error -ss 3.0 -i "$saida/kit-edicao-pronta-v2.mp4" -frames:v 1 \
  -quality 85 "$saida/kit-edicao-pronta-v2.webp"

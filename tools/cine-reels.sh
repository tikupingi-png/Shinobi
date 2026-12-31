#!/usr/bin/env bash
# Two smaller reels for the private mobile review page. Full-res MP4s remain downloadable.
set -euo pipefail
dest=${DEST:-cinema}
export FRAMES=${FRAMES:-frames}
shots=(flash guardian bomb gravity edo)
if [[ ${SET:-} == legends ]];then shots=(push forest reaper chains fern);fi
if [[ ${SET:-} == heir ]];then
 shots=(severance zero_gap beastcmd foresight mirrorworld trueface blooddebt fathershield)
fi
if [[ ${SET:-} == hour ]];then
 shots=(record rewind reality echo_loop false_fate fate_rev shaper)
fi
if [[ ${SET:-} == arms ]];then
 shots=(firewall fireblade firespear clad gust counterfan reflectfan greatfan)
fi
if [[ ${SET:-} == wishes ]];then
 shots=(tear husk endflame lifetime deathday lovehate thousandeyes memorial)
fi
if [[ ${SET:-} == eyes ]];then shots=(pyre warp moon mind rewrite);fi
if [[ ${SET:-} == life ]];then shots=(last crown banners fallen still);fi
function reel(){
 local source=$1 fps=$2 output=$3
 local all=$source/sequence-${SET:-original}-$output current=0
 mkdir -p "$all"
 : >"$all/audio.raw"
 for k in "${shots[@]}";do
   for f in "$source/$k/"*.jpg;do
    ln -sf "$(realpath "$f")" "$all/$(printf '%04d' "$current").jpg"
    current=$((current+1))
   done
   cat "$source/$k/sound.s16" >>"$all/audio.raw"
 done
 ffmpeg -y -loglevel error -threads 2 -framerate "$fps" -i "$all/%04d.jpg" -f s16le -ar 24000 -ac 1 -i "$all/audio.raw" \
   -vf 'scale=648:1152:out_color_matrix=bt709:out_range=tv,format=yuv420p' -threads 2 -c:v libx264 -preset veryfast -crf 21 -colorspace bt709 -color_trc bt709 -color_primaries bt709 \
   -c:a aac -b:a 100k -ar 48000 -movflags +faststart "$dest/$output.mp4"
}
reel "$FRAMES" 30 Showcase
if [[ ${SET:-} == life ]];then exit 0;fi
# Izanagi is a paid life event with no repeat-cast version.
if [[ ${SET:-} == eyes ]];then shots=(pyre warp moon mind);fi
if [ -z "${SKIP_REPEAT_RENDER:-}" ];then
 REPEAT=1 WIDTH=648 HEIGHT=1152 FPS=40 FRAMES="$FRAMES/short" node "$(dirname "$0")/cine-render.js" "${shots[@]}"
fi
reel "$FRAMES/short" 40 Repeats

#!/usr/bin/env bash
# Export the real renderer and foley to iOS-compatible H.264 / AAC.
set -euo pipefail
export FRAMES=${FRAMES:-frames}
dest=${DEST:-cinema}
mkdir -p "$dest"
shots=(flash guardian bomb gravity edo)
names=(Flying-Thunder-God Susanoo Tailed-Beast-Bomb Chibaku-Tensei Edo-Tensei)
poster=(39 101 66 93 86)
if [[ ${SET:-} == legends ]];then
 shots=(push forest reaper chains fern)
 names=(Almighty-Push Deep-Forest-Emergence Reaper-Death-Seal Adamantine-Sealing-Chains Dance-of-the-Seedling-Fern)
 poster=(82 119 82 114 121)
fi
if [[ ${SET:-} == heir ]];then
 shots=(severance zero_gap beastcmd foresight mirrorworld trueface blooddebt fathershield)
 names=(Severance-Gaze Zero-Gap Beast-Command Foresight Mirror-World True-Face Blood-Debt Fathers-Shield)
 poster=(109 116 111 99 128 110 107 99)
fi
if [[ ${SET:-} == hour ]];then
 shots=(record rewind reality echo_loop false_fate fate_rev shaper)
 names=(Jikan-Record Jikan-Rewind Reality-Gaze Echo-Loop False-Fate Fate-Reversal Kagutsuchi)
 poster=(106 133 121 97 119 110 124)
fi
if [[ ${SET:-} == arms ]];then
 shots=(firewall fireblade firespear clad gust counterfan reflectfan greatfan)
 names=(Wall Blade Spear Mantle Clear-the-Air Uchiha-Return Uchiha-Reflection Great-Fan)
 poster=(97 98 110 112 77 74 85 115)
fi
if [[ ${SET:-} == wishes ]];then
 shots=(tear husk endflame lifetime deathday lovehate thousandeyes memorial)
 names=(Hitoshizuku Utsusemi Shuen-no-Hi Ukiyo Shikizuki Aizogan Senzogan Kuyo-no-Hi)
 poster=(84 87 129 98 126 116 100 105)
fi
if [[ ${SET:-} == eyes ]];then
 shots=(pyre warp moon mind rewrite)
 names=(Amaterasu Kamui Tsukuyomi Kotoamatsukami Izanagi)
 poster=(118 109 88 113 68)
elif [[ ${SET:-} == life ]];then
 shots=(last crown banners fallen still)
 names=(A-Life-Remembered Inauguration War-Declared The-Clan-Falls Time-Frozen)
 poster=(97 62 68 47 64)
fi
if [[ -z ${ENCODE_ONLY:-} ]];then node "$(dirname "$0")/cine-render.js" "${shots[@]}";fi
: > "$FRAMES/clips.txt"
: > "$FRAMES/all.s16"
for i in "${!shots[@]}"; do
 d="$FRAMES/${shots[i]}"
 target="$dest/${names[i]}"
 ffmpeg -y -loglevel error -threads 2 -framerate "${FPS:-30}" -i "$d/%04d.jpg" -f s16le -ar 24000 -ac 1 -i "$d/sound.s16" \
   -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -threads 2 -c:v libx264 -preset veryfast -crf 16 -colorspace bt709 -color_trc bt709 -color_primaries bt709 \
   -c:a aac -b:a 100k -ar 48000 -movflags +faststart "$target.mp4"
 cp "$d/$(printf '%04d' "${poster[i]}").jpg" "$target.jpg"
 convert "$target.jpg" -resize 180x320 -quality 83 "$target.webp"
 printf "file '%s'\n" "$(realpath "$target.mp4")" >> "$FRAMES/clips.txt"
 cat "$d/sound.s16" >> "$FRAMES/all.s16"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$FRAMES/clips.txt" -f s16le -ar 24000 -ac 1 -i "$FRAMES/all.s16" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 100k -ar 48000 -movflags +faststart "$dest/SHINDAI.mp4"

cd "$(dirname "$0")/.." ; mkdir -p samples/check; rm -rf samples/check/*.html; i=0
while read -r p; do i=$((i+1)); node src/render.js samples/check/$i.html "$p" $i; done <<'P'
make a purple fox running in the snow at night
a green dragon flying over a meadow at sunrise with mushrooms
a whale leaping out of the open sea at sunset
a skater in a skate park at dusk
a flamingo walking on an island at sunset
an octopus on a reef
an elephant and a giraffe walking on the savanna
a woman dancing on a city street at night in the rain
a wizard waving in the woods with crystals and fireflies
a surfer surfing at noon
an astronaut on the moon
an owl flying in the forest at night
a guitarist on a city street
P

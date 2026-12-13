# lantern-tide-fishing-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Alhazard29/lantern-tide-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Alhazard29/lantern-tide-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Lantern Tide is a cozy, complete fishing game that plays offline in a desktop browser: charge and aim your cast at a hot spot, read the nibbles, strike when the bobber plunges, then work the tension needle in the green while the fish pulls, runs and jumps. Three spots (Willow Pond, Heron River, Lantern Pier at dusk), fifteen species with rarity tiers and a journal that tracks counts and personal bests, a tackle shop (rods, bait, line), a day clock and weather that change what bites, a catch-of-the-day quest and a 90-second tournament mode. Synthesized WebAudio sound, seeded days via `?seed=`, an autoplay angler via `?demo=1`, no network, no assets — every fish and lantern is drawn in canvas code split into small named modules.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# then serve game/ with any static server and open it in a desktop browser, e.g.
python3 -m http.server 8000 --directory game
```

Controls: hold mouse or SPACE to charge a cast, release to throw; strike on the plunge; hold to reel and ease off in the red. 1/2/3 spots, J journal, B tackle shop, T tournament, P pause, M mute, H help.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4zhb3zrh&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

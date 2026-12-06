# THE WORLD TODAY — Sunday 6 December 2026

[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/farcasteralpha/makefun-news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/farcasteralpha/makefun-news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)

A one-image front page summing up the world news of Sunday 6 December 2026,
drawn pixel by pixel by `main.ts` (Node 22, standard library only — it encodes
its own PNG). The lead story is the execution of Fort Hood shooter Nidal Hasan
by firing squad in Texas; panels cover the Fujian tunnel fire that killed 26,
the deadly hostage attack on Pakistan's Reko Diq mine, a U.S. F-16 down near
the Strait of Hormuz with its pilot rescued, a Houthi missile shot down over
Riyadh, Jaan Tallinn's AI extinction warning, and Mike Waltz named White
House press secretary, with a ticker for John Bolton's six-month sentence,
the Sarov blast, and henna joining UNESCO's heritage list.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It writes a deterministic 1024x1024 `entry.png` (same bytes every run).

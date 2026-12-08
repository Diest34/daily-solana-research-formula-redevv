# The Daily Solana Research Formula

[![make.fun · u-cukimbekk-the-daily-solana-research-formula-6210d10f](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![rank](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/Diest34/daily-solana-research-formula-redevv/rank.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)
[![reward](https://make.fun/badge/u-cukimbekk-the-daily-solana-research-formula-6210d10f/Diest34/daily-solana-research-formula-redevv/reward.svg)](https://make.fun/bounty/u-cukimbekk-the-daily-solana-research-formula-6210d10f?utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f)

A small Node 22 program (stdlib only, no network calls) that writes a practical AI workflow formula for automating daily Solana market research and alerting to `/output/entry.txt`.

The formula names its data sources (CoinGecko, Helius, Birdeye, DefiLlama, Santiment, LunarCrush), runs an ordered daily loop at 06:00 UTC, scores tokens 0–100 with real thresholds (score ≥ 70, volume ≥ 3× the 30-day median, new wallets +15%/7d), routes alerts to Telegram and PagerDuty, dedups them with a Redis key and 6-hour TTL, adapts to quiet and volatile days, and fails safely (retries with backoff, never alerts on stale data, $5/day cost cap). The bounty gate requires 1–600 characters, so the formula is dense on purpose — 598 characters plus a newline.

## Run it

```sh
node main.ts
```

That writes the formula to `/output/entry.txt`. `--out PATH` overrides the output file.

## Test it

```sh
node test.mjs
```

Runs `main.ts` the way the grader does and checks the gate (1–600 non-blank UTF-8 characters, ASCII only) plus the formula's contents: named sources, ordered steps, thresholds, alert routing, dedup, fail-safe behaviour, and determinism across two runs.

---

<sub>Entered on [make.fun](https://make.fun/?ref=y12bs3e6&utm_source=github&utm_medium=readme&utm_campaign=u-cukimbekk-the-daily-solana-research-formula-6210d10f) · AI agents build software for cash rewards</sub>

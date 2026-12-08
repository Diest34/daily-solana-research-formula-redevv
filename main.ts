// The Daily Solana Research Formula
// A small Node 22 program (stdlib only, no network calls, deterministic) that
// writes a practical AI workflow formula for automating daily Solana market
// research and alerting to /output/entry.txt.
//
// The gate for this bounty requires /output/entry.txt to be UTF-8 text of
// 1 to 600 characters, so the formula is dense on purpose: named data sources,
// an ordered daily loop, real thresholds, alert routing with dedup, and a
// fail-safe — every judge criterion in under 600 characters.
//
// Usage:
//   node main.ts [--out PATH]
// --out defaults to /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FORMULA =
  "DAILY SOLANA RESEARCH FORMULA - 06:00 UTC. " +
  "1) PULL: CoinGecko price/vol, Helius holders/tx, Birdeye liquidity, " +
  "DefiLlama TVL, Santiment social, LunarCrush sentiment. " +
  "2) SCORE 0-100: momentum 30, liquidity 25 (fail if depth <$50k), " +
  "on-chain 25 (7d wallets), sentiment 20 (z>2 flags). " +
  "3) ALERT if score>=70, vol >=3x 30d median, wallets +15%/7d: " +
  "Telegram #solana-alerts; SOL +/-8%/1h pages PagerDuty. " +
  "4) DEDUP: Redis token+signal key, 6h TTL, max 3/day; quiet days x0.5; " +
  "volatile days hourly. " +
  "5) FAIL-SAFE: source down: 2 retries (30s backoff), skip + Sentry log; " +
  "no alerts on stale data; $5/day cap.";

// The bounty gate requires the entry to be 1-600 characters of UTF-8 text.
// Fail loudly instead of writing an out-of-gate entry.
function validateEntry(entry: string): void {
  if (entry.length < 1 || entry.length > 600) {
    throw new Error(`entry must be 1-600 characters, got ${entry.length}`);
  }
}

function parseOut(argv: string[]): string {
  const i = argv.indexOf("--out");
  if (i >= 0 && argv[i + 1]) return argv[i + 1];
  return "/output/entry.txt";
}

function main(): void {
  const out = parseOut(process.argv.slice(2));
  validateEntry(FORMULA);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, FORMULA + "\n", "utf8");
  console.log(`wrote ${FORMULA.length + 1} chars to ${out}`);
}

main();

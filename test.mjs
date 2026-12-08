// Local test suite for the Daily Solana Research Formula entry.
// Runs main.ts and verifies /output/entry.txt against the bounty gate
// (UTF-8 text, 1-600 characters, not only whitespace) and the judge brief
// (named sources, ordered loop, real thresholds, alert routing + dedup,
// fail-safe behaviour). Deterministic: two runs must be byte-identical.
// No network access is used anywhere.
//
// Usage: node test.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL(".", import.meta.url).pathname;
const OUT_A = join(tmpdir(), "solana-formula-a.txt");
const OUT_B = join(tmpdir(), "solana-formula-b.txt");

let passed = 0;
let failed = 0;
const failures = [];

function check(name, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`  PASS ${name}`);
  } else {
    failed++;
    failures.push(name);
    console.log(`  FAIL ${name}${detail ? " — " + detail : ""}`);
  }
}

function run(out) {
  execFileSync("node", [join(ROOT, "main.ts"), "--out", out], {
    encoding: "utf8",
    timeout: 30000,
  });
}

console.log("solana-research-formula local tests");

// 1. entrypoint exists
check("main.ts exists", existsSync(join(ROOT, "main.ts")));

// 2. program runs cleanly
let ran = false;
try {
  run(OUT_A);
  ran = true;
} catch (e) {
  console.log("  run error: " + String(e.message).slice(0, 300));
}
check("node main.ts exits 0", ran);

// 3. output file exists and is UTF-8 text
let text = "";
if (existsSync(OUT_A)) {
  text = readFileSync(OUT_A, "utf8");
}
check("entry.txt written", text.length > 0);
check("entry.txt not only whitespace", text.trim().length > 0);

// 4. gate: 1-600 characters
check("gate: 1-600 chars", text.length >= 1 && text.length <= 600, `got ${text.length}`);
check("gate: ASCII only (chars == bytes)", /^[\x00-\x7F]*$/.test(text));

// 5. judge criterion 2 — named data sources
for (const src of ["CoinGecko", "Helius", "Birdeye", "DefiLlama", "Santiment", "LunarCrush"]) {
  check(`names source ${src}`, text.includes(src));
}

// 6. judge criterion 3 — ordered daily loop with a run time
check("states run time 06:00 UTC", text.includes("06:00 UTC"));
check("ordered steps 1-5 present", ["1)", "2)", "3)", "4)", "5)"].every((s) => text.includes(s)));

// 7. judge criterion 4 — thresholds and alert routing + dedup
for (const t of ["score>=70", ">=3x", "+15%/7d", "+/-8%/1h", "6h TTL", "<$50k", "z>2"]) {
  check(`threshold present: ${t}`, text.includes(t));
}
check("alert route Telegram", text.includes("Telegram #solana-alerts"));
check("alert route PagerDuty", text.includes("PagerDuty"));
check("dedup via Redis key", text.includes("Redis token+signal key"));

// 8. judge criterion 5 — fail-safe: retries, stale data, cost cap
check("retry/backoff stated", text.includes("2 retries (30s backoff)"));
check("no alerts on stale data", text.includes("no alerts on stale data"));
check("cost cap stated", text.includes("$5/day cap"));
check("quiet-day adaptation", text.includes("quiet days x0.5"));
check("volatile-day adaptation", text.includes("volatile days hourly"));

// 9. deterministic: two runs byte-identical
run(OUT_B);
const textB = readFileSync(OUT_B, "utf8");
check("deterministic: two runs identical", text === textB);

// 10. no network calls in the entrypoint
const src = readFileSync(join(ROOT, "main.ts"), "utf8");
check("no fetch/http in main.ts", !/fetch\s*\(|https?\.request|node:http|node:net/.test(src));

// 11. default output path is /output/entry.txt
check("default --out is /output/entry.txt", src.includes('"/output/entry.txt"'));

// 12. formula mentions Solana research + alerting
check("on-topic: Solana + alert", /SOLANA/i.test(text) && /ALERT/i.test(text));

rmSync(OUT_A, { force: true });
rmSync(OUT_B, { force: true });

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log("failures: " + failures.join(", "));
  process.exit(1);
}

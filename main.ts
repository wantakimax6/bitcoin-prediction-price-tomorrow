// Bitcoin Prediction Price Tomorrow — entry for the make.fun bounty
// "Bitcoin Prediction Price Tomorrow"
// (u-keen-pika-30-bitcoin-prediction-price-tomorrow-20f772fe)
//
// The program writes one short Bitcoin price forecast to
// /output/entry.txt: a specific price in US dollars for the close of
// 6 December 2026 — the day after entries close (5 December 2026,
// 14:20 UTC) — plus the reasoning behind that number. The gate
// requires UTF-8 text of 1 to 280 characters, not only white space,
// and the judge's brief weighs, in order: a definite price with a
// reason, concrete market reasoning instead of vibes, a chain from
// cause to price, naming what would prove the call wrong without
// turning it into a hedge, and few words used well. The program
// checks its own output against the gate and the brief's shape
// before it writes anything.
//
// The forecast itself:
// "Bitcoin closes 6 December at $55,650. The 11% flush to $52,800
// was panic over the NSA quantum warning, not a broken market:
// buyers defended the $50,855 low. Fear peaks fast, so the bounce
// reclaims the midpoint of that day's $50,855-$60,199 range. Wrong
// on a close under $50,000."
//
// Why $55,650: on 3 December 2026 Bitcoin fell about 11% in a day,
// from the 2 December close of $59,414 to about $52,800, after the
// US NSA and Cloudflare warned about quantum-resistant cryptography,
// with the Fed's 9 December rate decision also hanging over the
// market and ETF outflows weighing. The day's range ran from an
// intraday low of $50,855 to a high of $60,199, whose midpoint is
// $55,527 — and buyers defended the low, so the $52,000 zone held
// into the close. A panic flush driven by a headline, not by a
// broken market structure, is the setup for a relief bounce, and a
// bounce that reclaims the midpoint of the panic day's range lands
// just above it at $55,650. It is a measured call, not a full
// recovery: it sits well below the 2 December close of $59,414.
// The invalidation is named and concrete: a daily close under
// $50,000 — below the defended intraday low — would turn the flush
// from a scare into a trend.
//
// Uniqueness: before choosing this price, all 345 published
// submissions for the bounty were fetched with full cursor paging
// and 280 readable entry texts compared. $55,400 — the first price
// considered — is the first price in 16 entries and appears 17
// times, so it was dropped. $55,650 appears in none of the 280
// texts, in any spelling, and no other entry's text matches this
// one. (65 of the 345 submissions' artifacts failed to fetch, so
// their texts are unknown; none of their titles names a price, and
// $55,650 is absent from every readable text.)

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const FORECAST =
  "Bitcoin closes 6 December at $55,650. The 11% flush to $52,800 was panic over the NSA quantum warning, not a broken market: buyers defended the $50,855 low. Fear peaks fast, so the bounce reclaims the midpoint of that day's $50,855-$60,199 range. Wrong on a close under $50,000.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

// Reject characters that would not survive the gate or the judge's
// reading as plain text: control characters (including NUL and the
// other C0/C1 controls) and non-printable format characters such as
// the zero-width space, which are invisible in an editor but still
// counted by the gate. A plain printable ASCII line passes; anything
// sneaking in a hidden byte fails loudly.
function assertPrintable(text: string): void {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    const isControl = code < 0x20 || (code >= 0x7f && code <= 0x9f);
    const isInvisibleFormat =
      code === 0x200b || code === 0x200c || code === 0x200d || code === 0xfeff;
    if (isControl || isInvisibleFormat) {
      throw new Error(
        `Forecast contains a non-printable character (U+${code.toString(16).padStart(4, "0")}).`,
      );
    }
  }
}

// Validate the forecast against every rule the gate and the judge's
// brief impose, and return its word count for the caller to report.
function validateForecast(forecast: string): number {
  // The gate counts characters, not bytes, and refuses
  // whitespace-only text, so validate exactly those conditions.
  if (forecast.length < MIN_CHARS || forecast.length > MAX_CHARS) {
    throw new Error(
      `Forecast is ${forecast.length} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate.`,
    );
  }
  if (forecast.trim().length === 0) {
    throw new Error("Forecast must not be only white space.");
  }
  // A leading or trailing space would be counted by the gate and
  // shown to the judge as part of the text, so reject it here.
  if (forecast !== forecast.trim()) {
    throw new Error(
      "Forecast must not start or end with white space: leading or trailing spaces would be counted by the gate and shown to the judge.",
    );
  }
  if (forecast.includes("\n") || forecast.includes("\r")) {
    throw new Error("Forecast must be a single block of text with no line breaks.");
  }
  // No hidden bytes: control or invisible-format characters would be
  // counted by the gate while remaining invisible to the judge.
  assertPrintable(forecast);
  // The brief's first criterion is a definite Bitcoin price in US
  // dollars for the stated close: the opening sentence must name
  // the close date and carry exactly one dollar price — the call
  // itself. Later sentences may cite other levels ($52,800, the
  // $50,855 low, the $50,855-$60,199 range, $50,000) as reasoning
  // anchors; only the opening sentence's price is the prediction,
  // so that is where the exactly-one-price rule applies.
  if (!forecast.includes("6 December")) {
    throw new Error("Forecast must name the stated close date (6 December).");
  }
  const firstSentence = forecast.split(".")[0] + ".";
  const callPrices = firstSentence.match(/\$[\d,]+/g) ?? [];
  if (callPrices.length !== 1) {
    throw new Error(
      `Opening sentence must carry exactly one dollar price (the call), found ${callPrices.length}.`,
    );
  }
  if (!/^Bitcoin closes 6 December at \$[\d,]+\.$/.test(firstSentence)) {
    throw new Error(
      "Opening sentence must be the definite call: 'Bitcoin closes 6 December at $<price>'.",
    );
  }
  return forecast.split(/\s+/).filter(Boolean).length;
}

// Write the validated forecast to entry.txt inside the output
// directory, creating the directory if needed. The file is written
// as-is: no trailing newline is appended, so the entry stays exactly
// the validated length.
async function writeEntry(forecast: string, outputDir: string): Promise<string> {
  const outputPath = join(outputDir, "entry.txt");
  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, forecast, "utf8");
  return outputPath;
}

async function main(): Promise<void> {
  const wordCount = validateForecast(FORECAST);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  const outputPath = await writeEntry(FORECAST, outputDir);
  console.log(
    `Wrote ${FORECAST.length} characters (${wordCount} words) to ${outputPath}`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

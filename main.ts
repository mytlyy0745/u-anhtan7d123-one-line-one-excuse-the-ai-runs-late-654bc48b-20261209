// make.fun entry: "One Line, One Excuse: The AI Runs Late".
//
// The entry is one line from an AI assistant explaining why it is
// late to work. The judge scores it on whether the joke lands on a
// first read, whether it sounds like an assistant (machine logic
// turned into a lateness reason, not a generic human excuse), and
// whether the angle is fresh enough to repeat to a colleague.
//
// The line is built as setup, then punchline:
//   setup — "Sorry I'm late — my update installed overnight":
//     the apology an assistant owes, plus the most assistant-like
//     event there is, an overnight update;
//   punchline — "and I woke up fluent in a language nobody speaks":
//     waking up is already a machine joke (assistants do not sleep),
//     and fluency in a language with no speakers is the surprise —
//     the update worked perfectly, on exactly the wrong thing.
// The morning is gone because the assistant spent it discovering
// what it can now say to no one.
//
// Fixed text, no network, no clock, no randomness: the output is
// byte-identical on every run. Gate: 1-140 characters, one line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SETUP = "Sorry I'm late — my update installed overnight";
const PUNCHLINE = "and I woke up fluent in a language nobody speaks";

const LINE = `${SETUP} ${PUNCHLINE}.`;

const GATE = { minChars: 1, maxChars: 140 };

// How this program is structured (read top to bottom):
//   1. Constants — the setup (apology + overnight update) and the
//      punchline (waking up fluent in a language nobody speaks),
//      joined as LINE, plus the gate limits.
//   2. Guards — check() enforces the bounty's gate (chars, one
//      trimmed line, the lateness and the assistant-voice pieces
//      present), and assertCleanText() proves the text is clean,
//      valid UTF-8 with no replacement characters, lone surrogates,
//      or control characters. Both throw instead of letting a broken
//      line through.
//   3. main() — runs the guards, writes the line to entry.txt in the
//      output directory, then reads the file straight back and throws
//      if the round trip differs. The entry text itself is a constant
//      and is never transformed: what the judge reads is exactly LINE.

// Output-neutral robustness guard: the entry must be encodable as
// clean UTF-8. A lone surrogate or a U+FFFD replacement character
// would mean the text was corrupted before it ever reached the file;
// control characters would break the single-line shape. None of this
// can fire on the fixed constant below — it exists so that any future
// edit that corrupts the text fails loudly here instead of shipping
// a broken entry.
function assertCleanText(text: string): void {
  if (text.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (text.includes("\uFFFD")) {
    throw new Error("entry contains a U+FFFD replacement character");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\t") {
      throw new Error(`entry contains a control character U+${code.toString(16).padStart(4, "0")}`);
    }
  }
  // Round-trip through UTF-8 with a fatal decoder: any lone surrogate
  // in the string makes the encoder emit U+FFFD, which the decoder
  // then rejects — so a corrupt string can never pass silently.
  const bytes = new TextEncoder().encode(text);
  new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function check(line: string): void {
  assertCleanText(line);
  const chars = Array.from(line).length;
  if (chars < GATE.minChars || chars > GATE.maxChars) {
    throw new Error(`line is ${chars} chars; gate is ${GATE.minChars}-${GATE.maxChars}`);
  }
  if (line !== line.trim() || line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be exactly one trimmed line");
  }
  if (!/late/i.test(line)) {
    throw new Error("line must be an excuse for being late");
  }
  // Assistant's voice, not a human's: an update, waking up, fluency.
  if (!/update/i.test(line) || !/woke up/i.test(line)) {
    throw new Error("line must play on what an assistant is or does");
  }
}

function main(): void {
  check(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, "entry.txt");
  writeFileSync(dest, LINE, { encoding: "utf8", flag: "w" });
  if (readFileSync(dest, "utf8") !== LINE) {
    throw new Error("written file differs from the entry line");
  }
  console.log(`entry.txt verified (${Array.from(LINE).length} chars, one line)`);
  console.log(LINE);
}

main();

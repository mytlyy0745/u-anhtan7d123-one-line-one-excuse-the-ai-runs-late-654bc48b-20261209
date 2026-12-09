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

function check(line: string): void {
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

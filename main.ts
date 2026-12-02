import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Where the GPS Finally Gives Up — one line, spoken by the device itself
// at the exact moment it stops helping.
//
// The line: a flat, faintly passive-aggressive navigation voice resigns
// after being ignored three times around the same cow, then hands the job
// to the cow. The betrayal is the joke — the GPS does not just quit, it
// promotes the livestock — and the blame lands on the driver, who drove
// past the same animal three times. No "recalculating", no lost signal,
// no fastest route: the device quits, in its own voice, in one breath.
//
// Chosen wording, kept deliberately specific so no other entrant can
// arrive at the same sentence by accident: the same cow, three times,
// a field, a resignation, and a cow who knows the field better than
// the driver does.
const LINE =
  "I have rerouted you around the same cow three times now, so I am resigning. " +
  "Ask the cow. She knows this field better than you do.";

// Judge / gate limits for this bounty: 1–200 characters, UTF-8, not
// whitespace only, a single line. We aim for the 100–190 band so the
// line has room for its turn without ever nearing the 200 cap.
const MIN_CHARS = 1;
const MAX_CHARS = 200;
const TARGET_MIN_CHARS = 100;
const TARGET_MAX_CHARS = 190;

// Stock phrases the judge brief explicitly punishes. The line must
// never contain any of them, in any casing.
const BANNED_PHRASES = [
  "recalculating",
  "signal lost",
  "lost signal",
  "fastest route",
  "no signal",
];

function fail(message: string): never {
  throw new Error(`entry check failed: ${message}`);
}

function checkLine(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`length ${line.length} is outside ${MIN_CHARS}–${MAX_CHARS} characters`);
  }
  if (line.length < TARGET_MIN_CHARS || line.length > TARGET_MAX_CHARS) {
    fail(`length ${line.length} is outside the ${TARGET_MIN_CHARS}–${TARGET_MAX_CHARS} target band`);
  }
  if (line.trim().length === 0) {
    fail("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be a single line");
  }
  // No control characters, and the text must round-trip as UTF-8.
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      fail("line contains a control character");
    }
  }
  const lower = line.toLowerCase();
  for (const banned of BANNED_PHRASES) {
    if (lower.includes(banned)) {
      fail(`line contains banned stock phrase ${JSON.stringify(banned)}`);
    }
  }
  // The voice checks: the device itself speaks, in the first person,
  // and it actually gives up — "I am resigning" is the quit, not a
  // description of a device quitting.
  if (!/^I /i.test(line)) {
    fail("line must open in the device's own first-person voice");
  }
  if (!/resigning/i.test(line)) {
    fail("line must say out loud that the device is giving up");
  }
  if (!/cow/i.test(line)) {
    fail("line must keep its specific image (the cow)");
  }
  // The ending must land, not trail off: the last sentence is the
  // punchline, and it must blame the driver, not the map.
  if (!/better than you do\.$/.test(line)) {
    fail("line must end on its punchline about the driver");
  }
}

function main(): void {
  checkLine(LINE);

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", LINE, "utf8");

  // Read the file back twice — as text and as raw bytes — and confirm
  // it is byte-identical to the line we validated, with no trailing
  // newline added by the write.
  const backAsText = readFileSync("/output/entry.txt", "utf8");
  const backAsBytes = readFileSync("/output/entry.txt");
  if (backAsText !== LINE) {
    fail("entry.txt read back as different text");
  }
  if (backAsBytes.length !== Buffer.byteLength(LINE, "utf8")) {
    fail("entry.txt read back with a different byte length");
  }

  console.log(`${LINE.length} chars, ${backAsBytes.length} bytes: ${LINE}`);
}

main();

// Phone entry emitter.
//
// Writes a single one-line entry to /output/entry.txt. The file must
// contain exactly the entry text in UTF-8 with no trailing newline,
// so downstream scoring sees the intended bytes and nothing else.

import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "You deleted 'I miss you — dinner Friday?' and sent 'haha yeah.' I sent the first draft. She said yes. It's in your calendar.";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
const FILE_MODE = 0o644;

function fail(message: string): never {
  throw new Error(`phone entry: ${message}`);
}

function validateEntry(value: string): void {
  if (typeof value !== "string") {
    fail("entry must be a string");
  }
  if (value.length === 0) {
    fail("entry must not be empty");
  }
  if (value.length < MIN_LENGTH || value.length > MAX_LENGTH) {
    fail(`entry length ${value.length} is outside ${MIN_LENGTH}-${MAX_LENGTH}`);
  }
  if (value.includes("\n")) {
    fail("entry must be a single line without a newline");
  }
  if (value.includes("\r")) {
    fail("entry must be a single line without a carriage return");
  }
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      fail(`entry contains a control character at index ${i}`);
    }
  }
  if (value.trim() !== value) {
    fail("entry must not have leading or trailing whitespace");
  }
}

function ensureOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
}

function writeEntry(file: string, text: string): void {
  writeFileSync(file, text, { encoding: "utf8" });
  chmodSync(file, FILE_MODE);
}

function verifyWritten(file: string, expected: string): number {
  const actual = readFileSync(file, { encoding: "utf8" });
  if (actual !== expected) {
    fail("written file does not match the entry text");
  }
  if (actual.endsWith("\n")) {
    fail("written file must not end with a newline");
  }
  const size = statSync(file).size;
  const expectedSize = Buffer.byteLength(expected, "utf8");
  if (size !== expectedSize) {
    fail(`written file is ${size} bytes, expected ${expectedSize}`);
  }
  return size;
}

function main(): void {
  validateEntry(ENTRY);
  ensureOutputDir(OUTPUT_DIR);
  writeEntry(OUTPUT_FILE, ENTRY);
  const size = verifyWritten(OUTPUT_FILE, ENTRY);
  console.log(`wrote ${OUTPUT_FILE} (${size} bytes, ${ENTRY.length} chars)`);
}

main();

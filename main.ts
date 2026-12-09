// Entrypoint for the phone entry.
// Writes one fixed line of text to entry.txt in the output directory
// and reads it back to prove the bytes on disk are exactly what was intended.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself: a single line, kept verbatim.
const ENTRY_TEXT =
  "You deleted 'I miss you — dinner Friday?' and sent 'haha yeah.' I sent the first draft. She said yes. It's in your calendar.";

const ENTRY_FILENAME = "entry.txt";
const FALLBACK_OUTPUT_DIR = "/output";

// Guard rails for the entry text. These keep the artifact honest:
// one short line, nothing sneaking in at the edges.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;

function validateEntry(text: string): void {
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error(
      `entry length ${text.length} is outside the allowed ${MIN_LENGTH}-${MAX_LENGTH} range`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line without newline characters");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // Reject control characters outright (tabs, NUL, DEL, and friends).
  // A printable one-liner should never need them, and catching them here
  // stops invisible bytes from riding along into the artifact.
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) {
      throw new Error(
        `entry contains a control character (U+${code
          .toString(16)
          .padStart(4, "0")
          .toUpperCase()}) at index ${i}`,
      );
    }
  }
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return fromEnv;
  }
  return FALLBACK_OUTPUT_DIR;
}

function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const targetPath = join(outputDir, ENTRY_FILENAME);
  // No trailing newline: the file holds the entry and nothing else.
  writeFileSync(targetPath, text, { encoding: "utf8" });
  chmodSync(targetPath, 0o644);
  return targetPath;
}

function verifyEntry(filePath: string, expected: string): void {
  // Compare raw bytes first: a UTF-8 decode can hide encoding surprises,
  // but the byte count cannot.
  const rawBytes = readFileSync(filePath);
  const expectedBytes = Buffer.byteLength(expected, "utf8");
  if (rawBytes.length !== expectedBytes) {
    throw new Error(
      `verification failed: ${filePath} holds ${rawBytes.length} bytes, expected ${expectedBytes}`,
    );
  }
  const onDisk = rawBytes.toString("utf8");
  if (onDisk !== expected) {
    throw new Error(
      `verification failed: ${filePath} does not match the expected entry`,
    );
  }
  if (onDisk.endsWith("\n") || onDisk.endsWith("\r")) {
    throw new Error(`verification failed: ${filePath} ends with a newline`);
  }
}

function main(): void {
  validateEntry(ENTRY_TEXT);
  const outputDir = resolveOutputDir();
  const writtenPath = writeEntry(outputDir, ENTRY_TEXT);
  verifyEntry(writtenPath, ENTRY_TEXT);
  const byteCount = Buffer.byteLength(ENTRY_TEXT, "utf8");
  console.log(`wrote ${byteCount} bytes to ${writtenPath}`);
}

main();

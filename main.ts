// make.fun entry: The Funniest Thing Your Phone Would Say
// Writes the phone's one line to entry.txt (UTF-8 gate, 1-200 chars).
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const entry = "You typed 'I'm over her.' I autocorrected it to 'I'm over here,' sent your location, and she was outside in four minutes. You're welcome.";

// Validate the gate before writing: single line, 1-200 characters.
if (entry.length < 1 || entry.length > 200) {
  throw new Error(`entry length must be 1-200 chars, got ${entry.length}`);
}
if (entry.includes("\n") || entry.includes("\r")) {
  throw new Error("entry must be a single line");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, entry, "utf8");
chmodSync(outPath, 0o644);
console.log(`wrote ${entry.length} chars to ${outPath}`);

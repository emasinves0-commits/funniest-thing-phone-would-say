// The Funniest Thing Your Phone Would Say — make.fun entry.
// Writes the phone's one line to entry.txt in MAKEFUN_OUTPUT_DIR
// (gate: UTF-8, 1-200 chars).
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry =
  "You deleted her number in March. She's still your lock screen. I see her face all day — one of us has moved on.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");
chmodSync(outPath, 0o644);
console.log(`wrote ${entry.length} chars to ${outPath}`);

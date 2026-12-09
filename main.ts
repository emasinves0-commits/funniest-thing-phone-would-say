// The Funniest Thing Your Phone Would Say — make.fun entry.
// Writes the phone's one line to /output/entry.txt (gate: UTF-8, 1-200 chars).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const entry =
  "You deleted her number in March. She's still your lock screen. I see her face all day — one of us has moved on.";

const outPath = "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, entry, "utf8");
console.log(`wrote ${entry.length} chars to ${outPath}`);

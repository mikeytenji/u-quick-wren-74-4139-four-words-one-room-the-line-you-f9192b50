import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

const LINE =
  "At my sister's wedding I stood up, tapped my glass, and said: 'To the bride — may this one last longer than the last one.'";

function outDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  return isAbsolute(dir) ? dir : join(process.cwd(), dir);
}

function main(): void {
  const chars = [...LINE];
  if (chars.length < 1 || chars.length > 140) {
    throw new Error("line must be 1-140 characters");
  }
  const bad = chars.some((c) => {
    const n = c.codePointAt(0) as number;
    return (n < 32 && n !== 10) || n === 127;
  });
  if (bad) {
    throw new Error("control character in line");
  }
  const quoteOpen = LINE.indexOf(": '");
  if (quoteOpen === -1) {
    throw new Error("line must contain quoted speech");
  }
  const quoteClose = LINE.indexOf("'", quoteOpen + 3);
  if (quoteClose === -1) {
    throw new Error("line must contain closing quote for speech");
  }
  const dir = outDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== LINE) {
    throw new Error("entry.txt read-back mismatch");
  }
  process.stdout.write(LINE);
}

main();

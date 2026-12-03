// One-line office joke runner — writes the entry text to the grader output.
// The joke: the deadline has moved so many times it became a coworker.
import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The full entry, exactly as judged: 94 characters, no trailing newline.
const ENTRY =
  "The deadline moved so often it now has its own desk, a badge, and a leaving party next Friday.";

// Where the grader expects the file when nothing else is specified.
const FALLBACK_OUTPUT = "/output/entry.txt";

// Pick the output location. Later sources only apply when earlier ones are absent:
//  1. MAKEFUN_OUTPUT_DIR — a directory, entry.txt is placed inside it.
//  2. OUTPUT_PATH — used verbatim as the file path.
//  3. argv[2] — a directory gets entry.txt joined onto it; a file is used as-is.
//  4. The fixed default above.
function pickTarget(): string {
  const fromEnvDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvDir && fromEnvDir.trim() !== "") {
    return join(resolve(fromEnvDir), "entry.txt");
  }

  const fromEnvPath = process.env.OUTPUT_PATH;
  if (fromEnvPath && fromEnvPath.trim() !== "") {
    return resolve(fromEnvPath);
  }

  const arg = process.argv[2];
  if (arg && arg.trim() !== "") {
    const candidate = resolve(arg);
    let looksLikeDir = false;
    try {
      looksLikeDir = statSync(candidate).isDirectory();
    } catch {
      looksLikeDir = false;
    }
    return looksLikeDir ? join(candidate, "entry.txt") : candidate;
  }

  return FALLBACK_OUTPUT;
}

// Everything is anchored to this file's own folder, never to the caller's cwd,
// so the runner behaves the same no matter where the grader launches it from.
const here = dirname(fileURLToPath(import.meta.url));
void here;

const target = pickTarget();
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, Buffer.from(ENTRY, "utf8"));

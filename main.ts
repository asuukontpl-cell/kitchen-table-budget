// Kitchen Table — the hand-in program (Node 22, standard library only).
//
// The site itself is the static files in app/ next to this file, and the
// screenshots in screenshots/. This program copies both into the output
// directory and writes dossier.json there with the kit's vendored library,
// exactly the summary the judge reads: the screenshots, the first load's
// files and bytes, and the site's source.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps, as the kit's starter states them: at most 4 screenshots
// of 256 KiB, app/ at most 993 entries and 16 MiB, dossier text 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out, caps));
  process.exitCode = 1;
}

// A short listing of what the output holds, to make a refusal readable when
// this runs outside the grader (the grader keeps a run's output from you).
function listProblems(dir: string, limits: DossierCaps): string {
  const lines: string[] = [];
  const walk = (path: string, prefix: string): void => {
    let entries: string[] = [];
    try {
      entries = readdirSync(path);
    } catch {
      lines.push(`${prefix} cannot be read`);
      return;
    }
    for (const name of entries) {
      const full = join(path, name);
      const st = statSync(full, { throwIfNoEntry: false });
      if (!st) continue;
      if (st.isDirectory()) walk(full, `${prefix}${name}/`);
      else lines.push(`${prefix}${name} (${st.size} bytes)`);
    }
  };
  walk(join(dir, "app"), "app/");
  walk(join(dir, "screenshots"), "screenshots/");
  lines.push(`caps: ${limits.app_max_files} app entries, ${limits.app_max_bytes} app bytes, ${limits.screenshots?.max} screenshots of ${limits.screenshots?.max_bytes} bytes`);
  return lines.join("\n");
}

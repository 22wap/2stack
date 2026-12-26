#!/usr/bin/env bun
// Teasers HyperFrames aux couleurs d'une marque. Thèmes partagés avec le skill `doc`.
//   video.ts new <dossier> <thème>       crée le projet (thème, polices, logo, sons, départ)
//   video.ts check <dossier>             contrôle la composition
//   video.ts render <dossier> [film.mp4] [draft]
//   video.ts planche <film.mp4> [début] [fin] [images]   planche d'images datées
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";

const DEPS = { hyperframes: "0.10.75", gsap: "3.13.0" };
const deps = join(process.env.HOME!, ".cache/2stack-video", Bun.hash(JSON.stringify(DEPS)).toString(36));
const themes = resolve(import.meta.dir, "../doc/themes");
const fonts = resolve(import.meta.dir, "../doc/fonts");
const [cmd, target, ...rest] = process.argv.slice(2);
if (!cmd || !target) {
  console.error("usage: video.ts new|check|render|planche <dossier ou film> …");
  process.exit(2);
}

// HyperFrames ne cherche pas le Chrome de Playwright, souvent le seul présent sur un serveur.
const chrome = [process.env.CHROME, Bun.which("google-chrome-stable"), Bun.which("google-chrome"), Bun.which("chromium"),
  ...new Bun.Glob(".cache/ms-playwright/chromium-*/chrome-linux*/chrome").scanSync({ cwd: process.env.HOME!, absolute: true, dot: true })]
  .find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome introuvable : définis CHROME");

const run = (args: string[], cwd = process.cwd()) => {
  const p = Bun.spawnSync(args, { cwd, stdout: "pipe", stderr: "pipe", env: { ...process.env, HYPERFRAMES_BROWSER_PATH: chrome, HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_NO_UPDATE_CHECK: "1", HYPERFRAMES_NO_WARM_CHECK: "1" } });
  const text = p.stdout.toString() + p.stderr.toString();
  if (p.exitCode !== 0) throw new Error(`${basename(args[0])} ${args[1] ?? ""} : ${text.slice(-12000)}`);
  return text;
};
const install = () => {
  if (existsSync(join(deps, "node_modules/gsap"))) return;
  mkdirSync(deps, { recursive: true });
  writeFileSync(join(deps, "package.json"), JSON.stringify({ private: true, dependencies: DEPS }));
  run([Bun.which("npm") ?? process.execPath, "install", "--silent"], deps);
};
const hf = (...args: string[]) => run([Bun.which("node")!, join(deps, "node_modules/hyperframes/bin/hyperframes.mjs"), ...args], resolve(target));
const seconds = (file: string) => Number(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]));

function planche(film: string, from = 0, to = seconds(film), count = 24): string {
  const sheet = join(tmpdir(), `planche-${basename(film, ".mp4")}-${from}-${to.toFixed(1)}.jpg`);
  const step = (to - from) / count;
  const [w, h] = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", film]).trim().split(",").map(Number);
  const columns = h > w ? 8 : 4;
  run(["ffmpeg", "-v", "error", "-y", "-ss", String(from), "-t", String(to - from), "-copyts", "-i", film, "-vf",
    `fps=${1 / step}:start_time=${from},scale=${1920 / columns}:-2,drawtext=text='%{pts\\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=${columns}x${Math.ceil(count / columns)}:padding=6:color=gray`, "-frames:v", "1", sheet]);
  return sheet;
}

if (cmd === "new") {
  const [theme] = rest;
  const from = join(themes, theme ?? "");
  if (!theme || !existsSync(join(from, "theme.yml"))) throw new Error(`Thème inconnu : ${theme}`);
  if (existsSync(join(target, "index.html"))) throw new Error(`${target} contient déjà une composition`);
  install();
  const assets = join(target, "assets");
  mkdirSync(assets, { recursive: true });
  const spec = Bun.YAML.parse(readFileSync(join(from, "theme.yml"), "utf8")) as { name: string; fonts: { family: string; weight: number; file: string }[] };
  const faces = spec.fonts.map((f) => {
    copyFileSync(join(fonts, f.file), join(assets, f.file));
    return `@font-face { font-family: "${f.family}"; font-weight: ${f.weight}; src: url(assets/${f.file}) format("woff2"); }`;
  });
  const css = readFileSync(join(from, "theme.css"), "utf8").match(/:root \{[\s\S]*?\n\}/)![0];
  writeFileSync(join(target, "theme.css"), `${faces.join("\n")}\n${css}\n`);
  const svgs = ["logo.svg", "mark.svg"].filter((f) => existsSync(join(from, f)));
  for (const f of svgs) copyFileSync(join(from, f), join(assets, f));
  copyFileSync(join(deps, "node_modules/gsap/dist/gsap.min.js"), join(assets, "gsap.min.js"));
  cpSync(join(deps, "node_modules/hyperframes/dist/skills/media-use/audio/assets/sfx"), join(assets, "sfx"), { recursive: true });
  let html = readFileSync(join(import.meta.dir, "starter.html"), "utf8").replaceAll("{{marque}}", spec.name || "Teaser");
  // Marque blanche : la signature seule, au centre.
  if (!svgs.includes("logo.svg")) html = html.split("\n").filter((l) => !/#logo|id="logo"/.test(l)).join("\n").replace("top: 660px; text-align: center; font-size: 58px", "top: 480px; text-align: center; font-size: 96px");
  writeFileSync(join(target, "index.html"), html);
  console.log(`${target} prêt (${spec.name || "marque blanche"}) : écris index.html, puis check et render`);
} else if (cmd === "check") {
  install();
  // Le rapport de hyperframes, sans son journal ; code 1 s'il reste une erreur.
  let text: string, ok = true;
  try { text = hf("check"); } catch (e) { ok = false; text = String((e as Error).message); }
  console.log(text.split("\n").filter((l) => l.trim() && !/^\[hyperframes\]|^\s+npx |^\(Or set/.test(l)).join("\n"));
  if (!ok) process.exit(1);
} else if (cmd === "render") {
  install();
  const out = resolve(rest.find((a) => a.endsWith(".mp4")) ?? join(target, `${basename(resolve(target))}.mp4`));
  mkdirSync(dirname(out), { recursive: true });
  hf("render", "--output", out, "--quality", rest.includes("draft") ? "draft" : "high", "--quiet");
  console.log(JSON.stringify({ film: out, secondes: Number(seconds(out).toFixed(2)), Mo: Number((Bun.file(out).size / 1e6).toFixed(1)), planche: planche(out) }, null, 1));
} else if (cmd === "planche") {
  const n = rest.map(Number);
  console.log(planche(resolve(target), n[0], n[1], n[2]));
} else throw new Error(`Commande inconnue : ${cmd}`);

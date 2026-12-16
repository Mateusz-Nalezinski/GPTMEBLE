import { mkdtemp, readFile, readdir, rm, mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { build } from "vite";

const work = await mkdtemp(resolve(".hardware-preview-"));
const imagesDir = "public/okucia/podglad";
try {
  await build({
    mode: "hardware-offline",
    publicDir: false,
    build: {
      outDir: work,
      manifest: false,
      modulePreload: false,
      cssCodeSplit: false,
      rolldownOptions: { output: { codeSplitting: false } },
    },
  });
  const html = await readFile(join(work, "okucia", "index.html"), "utf8");
  const tags = [
    [/<script\b[^>]*\bsrc="(?:\.\.\/|\.\/)?(assets\/[^"\n]+)"[^>]*><\/script>/, "script type=\"module\"", "script"],
    [/<link\b[^>]*\bhref="(?:\.\.\/|\.\/)?(assets\/[^"\n]+\.css)"[^>]*>/, "style", "style"],
  ];
  let packed = html;
  for (const [pattern, open, close] of tags) {
    const asset = packed.match(pattern)?.[1];
    if (!asset) throw new Error(`Missing ${close} in the hardware preview.`);
    const content = await readFile(join(work, asset), "utf8");
    packed = packed.replace(pattern, () => `<${open}>${content.replaceAll(`</${close}`, `<\\/${close}`)}</${close}>`);
  }
  const images = {};
  for (const name of (await readdir(imagesDir)).filter(name => name.endsWith(".webp")).sort()) {
    images[name] = `data:image/webp;base64,${(await readFile(join(imagesDir, name))).toString("base64")}`;
  }
  if (Object.keys(images).length !== 30) throw new Error("Expected 30 fallback views.");
  packed = packed.replace("</head>", () => `<script>window.hardwarePreviewImages=${JSON.stringify(images)};</script></head>`);
  await mkdir("dist/okucia", { recursive: true });
  await writeFile("dist/okucia/gptmeble-okucia.html", packed);
} finally {
  await rm(work, { recursive: true, force: true });
}

#!/usr/bin/env python3
"""Extract selected OEM catalogue pages for local reference only; never upload."""
import argparse
import hashlib
import json
import re
from pathlib import Path
import fitz

HERE = Path(__file__).resolve().parent
INDEX = HERE / "cards" / "source-index.json"

def pages(value):
    # Strip comments, but do not infer unspecified pages.
    value = value.split("(", 1)[0].strip()
    if not re.fullmatch(r"\d+(?:\s*(?:[-–/,])\s*\d+)*", value):
        raise ValueError(f"Unresolved page reference: {value!r}")
    result = set()
    for part in re.split(r"[/,]", value):
        bounds = re.split(r"[-–]", part)
        a, b = int(bounds[0]), int(bounds[-1])
        if not 1 <= a <= b <= 2000:
            raise ValueError(f"Invalid page range: {part}")
        result.update(range(a, b + 1))
    return sorted(result)

def source_key(ref):
    if ref["kind"] == "catalogue-page" and "publications.blum.com/2026/catalogue/" in ref["url"]:
        return "blum"
    if ref["kind"] == "catalogue-index":
        if "GTV 2025" in ref["label"]:
            return "gtv2025"
        if "GTV 2023" in ref["label"]:
            return "gtv2023"
    return None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("blum", "gtv2025", "gtv2023"):
        parser.add_argument("--" + key, type=Path)
        parser.add_argument("--" + key + "-offset", type=int,
                            help="Physical PDF page number minus printed page number (both 1-based).")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    out = args.out.resolve()
    # Do not place original extracts anywhere inside this Git checkout.
    for parent in (HERE, *HERE.parents, out, *out.parents):
        if (parent / ".git").exists() and out.is_relative_to(parent):
            parser.error("Choose an output directory outside every Git checkout.")
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        parser.error("Output directory must be empty; use a new directory.")
    sources = {}
    manifest = {"status": "UNREVIEWED_LOCAL_REFERENCE", "sources": {}, "cards": []}
    try:
        for key in ("blum", "gtv2025", "gtv2023"):
            path = getattr(args, key)
            if path is None:
                continue
            offset = getattr(args, key + "_offset")
            if offset is None:
                parser.error(f"--{key}-offset is required; check printed page numbers in the actual PDF.")
            path = path.resolve()
            doc = fitz.open(path)
            if not doc.is_pdf or doc.needs_pass:
                doc.close()
                raise ValueError(f"Invalid/unreadable PDF: {path}")
            sources[key] = (doc, offset)
            with path.open("rb") as stream:
                sha = hashlib.file_digest(stream, "sha256").hexdigest()
            manifest["sources"][key] = {"filename": path.name, "sha256": sha,
                                         "pageCount": len(doc), "offset": offset}
        if not sources:
            parser.error("Provide at least one source catalogue PDF.")
        cards = json.loads(INDEX.read_text(encoding="utf-8"))["cards"]
        for card in cards:
            cid = card["id"]
            if not re.fullmatch(r"[a-z0-9-]+", cid):
                raise ValueError("Invalid card id")
            record = {"id": cid, "outputs": [], "notExtracted": []}
            grouped = {}
            for ref in card["documents"]:
                key = source_key(ref)
                if key not in sources:
                    record["notExtracted"].append({"label": ref["label"], "reason": "source not supplied or not a catalogue page"})
                    continue
                try:
                    pp = pages(ref["printedPages"])
                except (KeyError, ValueError) as err:
                    record["notExtracted"].append({"label": ref["label"], "reason": str(err)})
                    continue
                grouped.setdefault(key, set()).update(pp)
            for key, printed in grouped.items():
                doc, offset = sources[key]
                valid = []
                for p in sorted(printed):
                    index = p + offset - 1
                    if 0 <= index < len(doc):
                        valid.append((p, index))
                    else:
                        record["notExtracted"].append({"label": f"{key} printed {p}", "reason": "page outside PDF"})
                if not valid:
                    continue
                target = out / cid / (key + ".pdf")
                target.parent.mkdir(exist_ok=True)
                with fitz.open() as selected:
                    for p, index in valid:
                        selected.insert_pdf(doc, from_page=index, to_page=index)
                    selected.save(target, garbage=3, deflate=True)
                # Preserve actual page mapping, not a claim that the page matches SKU.
                record["outputs"].append({"path": str(target.relative_to(out)), "printedPages": [p for p, _ in valid],
                                          "physicalPages": [i + 1 for _, i in valid], "review": "required"})
            manifest["cards"].append(record)
    finally:
        for doc, _ in sources.values():
            doc.close()
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Extracted {sum(len(c['outputs']) for c in manifest['cards'])} PDF files; visual review required.")
    print(out / "manifest.json")

if __name__ == "__main__":
    main()

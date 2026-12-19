#!/usr/bin/env python3
"""Download indexed OEM documents outside the public Git checkout; do not redistribute."""
import argparse
import hashlib
import json
from pathlib import Path
import urllib.request
import urllib.parse
import fitz

HERE = Path(__file__).resolve().parent
LIMIT = 64 * 1024 * 1024

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    out = args.out.resolve()
    for parent in (out, *out.parents, HERE, *HERE.parents):
        if (parent / ".git").exists() and out.is_relative_to(parent):
            parser.error("Use a folder outside the Git checkout")
    out.mkdir(parents=True, exist_ok=True)
    index = json.loads((HERE / "cards/installation-index.json").read_text(encoding="utf-8"))
    report = {"files": {}, "cards": []}
    for card in index["cards"]:
        urls = list(dict.fromkeys(card.get("directPdfLinks", [])))
        results = []
        for url in urls:
            if url not in report["files"]:
                row = {"url": url, "status": "FAILED"}
                try:
                    parsed = urllib.parse.urlparse(url)
                    if parsed.scheme != "https" or not parsed.hostname:
                        raise ValueError("Only HTTPS sources allowed")
                    key = hashlib.sha256(url.encode()).hexdigest()[:16]
                    req = urllib.request.Request(url, headers={"User-Agent": "GPTMEBLE reference download/1.0"})
                    with urllib.request.urlopen(req, timeout=30) as resp:
                        if urllib.parse.urlparse(resp.geturl()).scheme != "https":
                            raise ValueError("Non-HTTPS redirect")
                        raw = resp.read(LIMIT+1)
                    if len(raw) > LIMIT or not raw.startswith(b"%PDF-"):
                        raise ValueError("Not a PDF or file exceeds limit")
                    with fitz.open(stream=raw, filetype="pdf") as doc:
                        if doc.needs_pass or len(doc) < 1:
                            raise ValueError("Protected or empty PDF")
                        count = len(doc)
                    target = out / (key + ".pdf")
                    if target.exists() and target.read_bytes() != raw:
                        raise ValueError("Existing file differs; use new output directory")
                    if not target.exists():
                        target.write_bytes(raw)
                    row.update(status="DOWNLOADED_UNREVIEWED", file=target.name, bytes=len(raw), pages=count, sha256=hashlib.sha256(raw).hexdigest())
                except Exception as exc:
                    row["error"] = str(exc)
                report["files"][url] = row
            results.append(report["files"][url]["status"])
        report["cards"].append({"id":card["id"], "urls":urls, "status":"NO_DIRECT_URL" if not urls else ("DOWNLOADED_UNREVIEWED" if all(x=="DOWNLOADED_UNREVIEWED" for x in results) else "PARTIAL_OR_FAILED")})
    (out / "download-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("PDF downloads:", sum(x["status"]=="DOWNLOADED_UNREVIEWED" for x in report["files"].values()), "/", len(report["files"]))
    print("Review required:", out / "download-report.json")
    return int(any(x["status"]!="DOWNLOADED_UNREVIEWED" for x in report["cards"]))

if __name__ == "__main__":
    raise SystemExit(main())

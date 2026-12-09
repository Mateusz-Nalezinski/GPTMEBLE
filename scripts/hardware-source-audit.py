"""Optional developer audit. pip install pymupdf; no runtime/CI dependency.
Only metadata/hashes are exported. Original text, drawings and models stay local.
Usage: python scripts/hardware-source-audit.py path/to/catalogue.pdf
"""
import hashlib
import json
import re
import sys
from pathlib import Path
import pymupdf

EXPECTED = '237f8a12719d95be85086d4f0e2d26c703606ffe288440c904ba3e114676984d'
RANGES = [
    (55,101,'hinges'),(102,110,'buffers-push'),(111,126,'lifts'),
    (127,163,'slides'),(164,235,'drawer-systems'),(236,241,'drawer-accessories'),
    (242,273,'joinery'),(274,278,'worktop-strips'),(279,286,'rail-accessories'),
    (287,313,'wardrobe'),(314,343,'kitchen'),(344,360,'office'),(361,369,'other'),
    (370,506,'handles-knobs'),(507,535,'hooks'),(536,547,'shelf-brackets'),
    (548,576,'furniture-legs'),(577,591,'tall-legs'),(592,609,'castors'),
    (610,646,'bottom-sliding-door'),(647,657,'top-sliding-door'),
    (658,667,'led-strips'),(668,692,'led-profiles'),(693,712,'led-accessories'),
    (713,719,'led-fixtures'),(720,737,'power-sockets'),(738,759,'tools'),
    (760,765,'legend'),(766,783,'sku-index'),(784,784,'legal'),
]
def main():
    source = Path(sys.argv[1])
    sha = hashlib.file_digest(source.open('rb'), 'sha256').hexdigest()
    if sha != EXPECTED:
        raise SystemExit('Different source edition: review page map instead of overwriting this audit.')
    pages = []
    with pymupdf.open(source) as doc:
        for i,page in enumerate(doc):
            text = page.get_text()
            printed = i-1 if 57 <= i+1 <= 786 else None
            section = next((name for lo,hi,name in RANGES if printed is not None and lo<=printed<=hi), 'frontmatter' if i<56 else 'endmatter')
            # Candidate tokens, not a verified SKU/product count (includes colour placeholders).
            candidates = set(re.findall(r'\b[A-Z]{2,4}-[A-Z0-9][A-Z0-9*-]*(?:-[A-Z0-9*]+)+\b', text))
            pages.append({'pdfPage':i+1,'printedPage':printed,'section':section,'textCharacters':len(text),'textSha256':hashlib.sha256(text.encode()).hexdigest(),'skuCandidateCount':len(candidates),'verification':'text-screened'})
        if len(pages)!=788: raise SystemExit('Unexpected page count.')
    result={'auditVersion':1,'catalogueSha256':sha,'pdfPages':len(pages),'extractor':'PyMuPDF '+pymupdf.VersionBind,'method':'All pages text-screened; selected engineering drawings visually reviewed. Counts are candidates, not verified products.','pages':pages}
    target=Path('docs/hardware/catalogue-audit.json');target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'pages':len(pages),'characters':sum(p['textCharacters'] for p in pages),'sections':{n:sum(p['section']==n for p in pages) for n in dict.fromkeys(p['section'] for p in pages)}},ensure_ascii=False))
if __name__=='__main__': main()

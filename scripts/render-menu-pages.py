import pypdfium2 as pdfium
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

for lang in ("en", "tr"):
    pdf_path = PUBLIC / f"menu-{lang}.pdf"
    pdf = pdfium.PdfDocument(str(pdf_path))
    for index in range(len(pdf)):
        page = pdf[index]
        image = page.render(scale=2).to_pil().convert("RGB")
        dest = PUBLIC / f"menu-{lang}-{index + 1}.jpg"
        image.save(dest, "JPEG", quality=82, optimize=True, progressive=True)
        print(dest.name, image.size)
    pdf.close()

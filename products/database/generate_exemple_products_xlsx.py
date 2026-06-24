# -*- coding: utf-8 -*-
"""Génère exemple_donnees_products.xlsx (stdlib uniquement). Exécuter: python generate_exemple_products_xlsx.py"""
import zipfile
import io
from xml.sax.saxutils import escape

OUT = "exemple_donnees_products.xlsx"

HEADERS = [
    "type",
    "nom",
    "prix_unitaires",
    "ref_interne",
    "ref_fabricant",
    "code_barre",
    "couleur",
    "taille",
    "rayon",
    "famille",
    "sous_famille",
    "description",
    "station_id",
    "client_id",
]

ROWS = [
    [
        "matériel",
        "T-shirt coton",
        "24.90",
        "TS-COT-001",
        "FAB-TS-2024",
        "3760123456789",
        "Bleu marine",
        "M",
        "Vêtements / Homme",
        "Textile",
        "T-shirts",
        "T-shirt col rond, 100% coton.",
        "1",
        "1",
    ],
    [
        "matériel",
        "T-shirt coton",
        "24.90",
        "TS-COT-002",
        "FAB-TS-2024",
        "3760123456796",
        "Blanc",
        "L",
        "Vêtements / Homme",
        "Textile",
        "T-shirts",
        "Même réf. fabricant, autre code-barres (taille/couleur).",
        "1",
        "1",
    ],
    [
        "matériel",
        "Chaussure running",
        "89.00",
        "CH-RUN-010",
        "SNK-RUN-X1",
        "3666158094123",
        "Noir / Orange",
        "42",
        "Chaussures / Sport",
        "Chaussures",
        "Running",
        "Semelle amortissante.",
        "1",
        "1",
    ],
    [
        "service",
        "Prestation montage",
        "45.00",
        "SRV-MNT-01",
        None,
        None,
        None,
        None,
        "Services",
        "Atelier",
        "Montage",
        "Forfait main d'œuvre.",
        "1",
        "1",
    ],
]


def cell_ref(col_idx: int, row_idx: int) -> str:
    col = ""
    n = col_idx
    while True:
        col = chr(65 + (n % 26)) + col
        n = n // 26 - 1
        if n < 0:
            break
    return f"{col}{row_idx}"


def inline_cell(col_idx: int, row_idx: int, text) -> str:
    r = cell_ref(col_idx, row_idx)
    if text is None or text == "":
        return f'<c r="{r}"/>'
    t = escape(str(text), {'"': "&quot;", "'": "&apos;"})
    return f'<c r="{r}" t="inlineStr"><is><t>{t}</t></is></c>'


def build_sheet() -> str:
    parts = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
        "<sheetData>",
    ]
    # ligne 1 = en-têtes
    cells = "".join(inline_cell(i, 1, h) for i, h in enumerate(HEADERS))
    parts.append(f'<row r="1">{cells}</row>')
    for ri, row in enumerate(ROWS, start=2):
        cells = "".join(inline_cell(i, ri, v) for i, v in enumerate(row))
        parts.append(f'<row r="{ri}">{cells}</row>')
    parts.append("</sheetData>")
    parts.append("</worksheet>")
    return "\n".join(parts)


def main():
    sheet = build_sheet()
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(
            "[Content_Types].xml",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>""",
        )
        z.writestr(
            "_rels/.rels",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>""",
        )
        z.writestr(
            "xl/workbook.xml",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>
<sheet name="Products" sheetId="1" r:id="rId1"/>
</sheets>
</workbook>""",
        )
        z.writestr(
            "xl/_rels/workbook.xml.rels",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>""",
        )
        z.writestr(
            "xl/styles.xml",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="1"><fill><patternFill patternType="none"/></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>""",
        )
        z.writestr("xl/worksheets/sheet1.xml", sheet)
        z.writestr(
            "docProps/core.xml",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:title>Exemple produits ERP</dc:title>
<dc:creator>erp_backend</dc:creator>
</cp:coreProperties>""",
        )
        z.writestr(
            "docProps/app.xml",
            """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
<Application>Python zipfile</Application>
</Properties>""",
        )
    with open(OUT, "wb") as f:
        f.write(buf.getvalue())
    print("Créé:", OUT)


if __name__ == "__main__":
    main()

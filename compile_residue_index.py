"""Optional data refresh, not a build step. Never execute spreadsheet content."""

import hashlib
import io
import json
import math
import re
import urllib.request
import xml.etree.ElementTree as et
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

SOURCES = Path(__file__).resolve().parent / "sources"
PMC = "https://pmc-oa-opendata.s3.amazonaws.com/"
INPUTS = {
    "uniprot": (
        "https://rest.uniprot.org/uniprotkb/stream?query=%28proteome%3AUP000005640%29"
        "%20AND%20%28reviewed%3Atrue%29&format=tsv&fields=accession,sequence,"
        "sequence_version,ft_mod_res,ft_binding,ft_site,ft_act_site,ft_crosslnk",
        "42d2099a21bc12595cb9798c60d7e81d76f8b2f785ab8198c45b86b94afebf20",
    ),
    "huvec": (
        PMC + "PMC8602705.1/41467_2021_26982_MOESM4_ESM.xlsx",
        "b0e53efdd1eb5044ae072dd417b93a97b41d84c2e95991e977139eedb4492fbd",
    ),
    "turnover": (
        PMC + "PMC5814408.1/41467_2018_3106_MOESM5_ESM.xlsx",
        "e0503f49230680cbf86fbc86db145ba439c03382e584fde8f0d83241c9826515",
    ),
    "rna": (
        "https://v25.proteinatlas.org/download/tsv/rna_tissue_consensus.tsv.zip",
        "b001903da23f802c8dfbd1b6b3a8c20b831fedd4932f4bb721b06622d83ae60b",
    ),
    "ms": (
        "https://v25.proteinatlas.org/download/tsv/ms_tissue.tsv.zip",
        "4d66af3fbc521196239d9256773a99e4966b6fcd2aefb97f8c8d94591f4ed5b8",
    ),
}


def snapshot(key):
    url, digest = INPUTS[key]
    cached = SOURCES / "uniprot-sites-2026_04.tsv"
    if key == "uniprot" and cached.exists():
        data = cached.read_bytes()
    else:
        with urllib.request.urlopen(url, timeout=100) as response:
            data = response.read(30_000_000)
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"{key}: source changed; review before refreshing")
    return data


def worksheet(key, number, name):
    with zipfile.ZipFile(io.BytesIO(snapshot(key))) as book:
        sheets = et.fromstring(book.read("xl/workbook.xml")).findall(".//{*}sheet")
        assert sheets[number - 1].get("name") == name
        strings = ["".join(s.itertext()) for s in et.fromstring(book.read("xl/sharedStrings.xml"))]
        with book.open(f"xl/worksheets/sheet{number}.xml") as xml:
            for _, row in et.iterparse(xml):
                if not row.tag.endswith("}row"):
                    continue
                fields = {}
                for cell in row.findall("{*}c"):
                    text = cell.findtext("{*}v")
                    if text:
                        column = cell.get("r").rstrip("0123456789")
                        fields[column] = strings[int(text)] if cell.get("t") == "s" else text
                yield int(row.get("r")), fields
                row.clear()


HYDROXY_RESIDUES = {
    "proline": "P", "lysine": "K", "arginine": "R", "asparagine": "N",
    "aspartate": "D", "histidine": "H", "leucine": "L",
}


def annotations(fields, seq):
    for field, tag in zip(fields, ("MOD_RES", "BINDING", "SITE", "ACT_SITE", "CROSSLNK")):
        for feature in field.split(tag + " ")[1:]:
            # Do not project uncertain positions, isoform coordinates or ranges onto a single residue.
            pos = re.match(r"^(\d+)(?:\.\.(\d+))?;", feature)
            if not pos:
                continue
            start = int(pos[1])
            end = int(pos[2] or start)
            assert 1 <= start <= end <= len(seq)
            note = re.search(r'/(?:note|ligand)="([^"]+)"', feature)
            label = note[1] if note else tag
            layer = "function"
            if tag == "BINDING":
                layer = "binding"
            elif tag == "ACT_SITE":
                label = "Active site" + (": " + label if note else "")
            elif tag == "MOD_RES":
                hydroxy = re.fullmatch(
                    r"(?:\(3[rs]\)-|\(4r\)-)?(?:[345]-)?hydroxy([a-z]+)",
                    label.split(";")[0].lower(),
                )
                if hydroxy and hydroxy[1] in HYDROXY_RESIDUES:
                    assert start == end and seq[start - 1] == HYDROXY_RESIDUES[hydroxy[1]]
                    layer = "hydroxylation"
                elif re.match(r"N6.*lysine\b", label) and seq[start - 1] == "K":
                    layer = "ptm"
                elif re.match(r"3'-nitrotyrosine|Methionine .*sulfoxide|Cysteine sulf|S-nitrosocysteine", label):
                    layer = "redox"
                elif re.match("Deamidated (asparagine|glutamine)", label):
                    layer = "deamidation"
                else:
                    continue
            elif tag == "CROSSLNK":
                if not (seq[start - 1] == "K" and "in ubiquitin)" in label and start == end):
                    continue
                layer, label = "ptm", "Ubiquitin linkage"
            elif "glycated" in label.lower() or "susceptible to" in label.lower():
                continue
            papers = sorted(set(re.findall(r"ECO:(?:0000269|0007744)\|PubMed:(\d+)", feature)))
            yield [start, end, layer, label, papers]


def cell_lifetimes():
    # Only paired estimates from human cells. Columns Z onward are not used (mouse).
    data = defaultdict(list)
    for row, fields in worksheet("turnover", 1, "protein half lives high qual"):
        if row == 1:
            assert [fields[k].split(" replicate")[0] for k in "BHNT"] == [
                "Bcells", "NK cells", "Hepatocytes", "Monocytes"
            ]
            continue
        pairs = []
        for key in "BHNT":
            try:
                first, r1, second, r2 = [float(fields[chr(ord(key) + i)]) for i in (0, 2, 3, 5)]
            except (KeyError, ValueError):
                pairs.append(None)
                continue
            ok = min(r1, r2) > 0.85 and min(first, second) > 0 and math.isfinite(first + second)
            pairs.append([round(first, 3), round(second, 3)] if ok else None)
        data[fields.get("A")].append(pairs)
    return {gene: rows[0] for gene, rows in data.items() if len(rows) == 1 and any(rows[0])}


def expression(key, column, count):
    tissues = []
    data = defaultdict(list)
    with zipfile.ZipFile(io.BytesIO(snapshot(key))) as source:
        with source.open(Path(INPUTS[key][0]).stem) as tsv:
            assert next(tsv).decode().strip() == f"Gene\tGene name\tTissue\t{column}"
            for line in tsv:
                gene_id, gene, tissue, raw = line.decode().rstrip("\r\n").split("\t")
                if tissue not in tissues:
                    tissues.append(tissue)
                data[gene].append((float(raw) if raw else None, tissues.index(tissue), gene_id))
    assert len(tissues) == count
    peaks = {}
    for gene, rows in data.items():
        if len({r[2] for r in rows}) != 1 or len(rows) != len(tissues):
            continue
        # Include all ties at the third highest positive value.
        top = sorted((r for r in rows if r[0] and r[0] > 0), key=lambda r: -r[0])
        threshold = top[2][0] if len(top) >= 3 else 0
        peaks[gene] = [rows[0][2], [[i, n] for n, i, _ in top if n >= threshold]]
    return tissues, peaks


def compile_sites():
    index = json.loads((SOURCES / "structure-atlas.json").read_text(encoding="utf8"))["humanIndex"]
    assert index["release"] == "2026_04"
    entries = {key: (gene, length) for key, gene, length, _ in index["entries"]}
    counts = Counter(gene for gene, _ in entries.values())
    tissues, peaks = expression("rna", "nTPM", 51)
    ms_tissues, intensities = expression("ms", "Intensity", 20)
    halves = cell_lifetimes()
    proteins = {}
    for row in snapshot("uniprot").decode().splitlines()[1:]:
        key, seq, version, *fields = row.split("\t")
        gene, length = entries[key]
        assert len(seq) == length and len(fields) == 5 and key not in proteins
        item = {"seq": seq, "version": int(version)}
        features = list(annotations(fields, seq))
        if features:
            item["features"] = features
        if gene and ";" not in gene and counts[gene] == 1:
            if gene in peaks:
                item["rna"] = peaks[gene]
            if gene in intensities and intensities[gene][1]:
                if "rna" in item:
                    assert intensities[gene][0] == item["rna"][0], gene
                item["ms"] = intensities[gene]
            if gene in halves:
                item["hours"] = halves[gene]
        proteins[key] = item
    assert proteins.keys() == entries.keys()
    excluded = []
    for row, fields in worksheet("huvec", 3, "2_CM Sites_table_HUVEC"):
        if row < 4 or "D" not in fields:
            continue
        key = fields["A"]
        for token in fields["D"].split(";"):
            site = token.strip()
            if not re.fullmatch(r"K\d+", site):
                continue
            n = int(site[1:])
            if key not in proteins or proteins[key]["seq"][n - 1:n] != "K":
                excluded.append([row, key, site])
                continue
            proteins[key].setdefault("huvec", []).append([n, row])
    print("Excluded non-human or unmatched lysines:", excluded)
    for field in ("features", "huvec", "hours", "rna", "ms"):
        print(field, sum(field in item for item in proteins.values()))
    payload = {
        "inputs": INPUTS,
        "tissues": tissues,
        "msTissues": ms_tissues,
        "excluded": excluded,
        "proteins": proteins,
    }
    (SOURCES / "residue-index.json").write_text(
        json.dumps(payload, separators=(",", ":"), ensure_ascii=False), encoding="utf8"
    )


if __name__ == "__main__":
    compile_sites()

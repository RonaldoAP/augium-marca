"""Monta os pacotes .zip a partir de kit/, docs/, fontes/ e img/ (roda no GitHub Actions)."""
import zipfile
from pathlib import Path

R = Path(__file__).resolve().parent
(R/"zip").mkdir(exist_ok=True)
FONTES = ["Figtree-Variable.ttf", "Figtree-Italic-Variable.ttf", "OFL.txt"]

def tree(folder, prefix):
    return [(p, f"{prefix}/{p.relative_to(folder).as_posix()}") for p in sorted(folder.rglob("*")) if p.is_file()]

def pack(name, entries):
    with zipfile.ZipFile(R/"zip"/name, "w", zipfile.ZIP_DEFLATED) as z:
        for src, arc in entries:
            z.write(src, arc)

for folder in sorted((R/"kit").iterdir()):
    pack(f"augium-{folder.name[3:]}.zip", tree(folder, folder.name))
pack("augium-fontes-figtree.zip", [(R/"fontes"/n, n) for n in FONTES])
pack("augium-kit-completo.zip", tree(R/"kit", "logos") + tree(R/"docs", "documentos")
     + [(R/"fontes"/n, f"fontes/{n}") for n in FONTES]
     + [(R/"img/augium-padrao.svg", "padrao/augium-padrao.svg")])

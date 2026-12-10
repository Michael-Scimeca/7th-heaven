"""Regenerate components/wall/manifest.ts from the files in textures/.
Run from the kit root (or the project root with textures at public/grunge)."""
import os, glob, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'textures'
OUT  = sys.argv[2] if len(sys.argv) > 2 else 'components/wall/manifest.ts'
LABEL={'paint':'Scanned paint','brush':'Brush strokes','splatter':'Splatter & drips',
       'paper':'Torn paper','tape':'Tape','marks':'Marks','frame':'Frames','grit':'Grit'}
ORDER=['paint','brush','splatter','paper','tape','marks','frame','grit']
rows=[]
for fam in ORDER:
    for f in sorted(glob.glob(f'{ROOT}/{fam}/*')):
        name=os.path.basename(f)
        rows.append((fam, os.path.splitext(name)[0], f'{fam}/{name}', name.endswith('.svg')))
ts  = "// Generated from the files in public/grunge — do not hand-edit.\n"
ts += "// Regenerate with tools/make_manifest.py after adding textures.\n\n"
ts += 'import { ASSET_BASE } from "../assets";\n\n'
ts += "export type AssetFamily = " + " | ".join(f'"{k}"' for k in ORDER) + ";\n\n"
ts += "export const FAMILY_LABEL: Record<AssetFamily, string> = {\n"
ts += "".join(f'  {k}: "{LABEL[k]}",\n' for k in ORDER) + "};\n\n"
ts += "export type AssetEntry = { family: AssetFamily; name: string; src: string; svg: boolean };\n\n"
ts += "export const ASSETS: AssetEntry[] = [\n"
for fam,name,rel,svg in rows:
    ts += f'  {{ family: "{fam}", name: "{name}", src: `${{ASSET_BASE}}/{rel}`, svg: {str(svg).lower()} }},\n'
ts += "];\n\nexport const ASSET_COUNT = ASSETS.length;\n"
open(OUT,'w').write(ts)
print('wrote', OUT, 'with', len(rows), 'assets')

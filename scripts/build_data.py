"""Gera docs/assets/workflows-data.js a partir dos JSON em workflows/ (para a página funcionar até offline)."""
import json, glob, os, sys
root = sys.argv[1]
out = []
for f in sorted(glob.glob(os.path.join(root, "workflows", "*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    out.append({"file": os.path.basename(f), "name": d["name"],
                "nodes": d["nodes"], "connections": d["connections"], "raw": d})
with open(os.path.join(root, "docs", "assets", "workflows-data.js"), "w", encoding="utf-8") as fh:
    fh.write("// Gerado automaticamente por scripts/build_data.py a partir de workflows/*.json\n")
    fh.write("window.WORKFLOWS = " + json.dumps(out, ensure_ascii=False) + ";\n")
print(len(out), "workflows")

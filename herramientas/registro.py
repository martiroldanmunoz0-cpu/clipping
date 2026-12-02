#!/usr/bin/env python3
"""Mete (o sustituye) entradas en data/publicados.json sin perder las que hay: registro.py <registro> <nuevas.json>"""
import json, sys
reg_p, new_p = sys.argv[1], sys.argv[2]
try:
    reg = json.load(open(reg_p, encoding="utf-8"))
except FileNotFoundError:
    reg = []
new = json.load(open(new_p, encoding="utf-8"))
ids = {x["guion"] for x in new}
reg = [x for x in reg if x["guion"] not in ids] + new
json.dump(reg, open(reg_p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(reg_p, "a").write("\n")

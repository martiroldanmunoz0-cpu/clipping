#!/usr/bin/env python3
"""gancho.py — control de GANCHO y RETENCIÓN antes de producir un guion (Shorts y largos).

Sale de lo que vimos con datos reales (docs/jaula-1000.md): los Shorts se quedaban en ~1.000 vistas
porque los 2 primeros segundos eran un plano quieto con personajes de pie y una frase de contexto,
y los largos no tenían clic (sin miniatura propia, título saturado) ni gancho limpio (hablaban del
episodio anterior en el segundo 5).

    python3 herramientas/gancho.py guiones/shorts/005-agujero-que-atraviesa-la-tierra.json
    python3 herramientas/gancho.py guiones/*/*.json          # todos
    python3 herramientas/gancho.py --todos                   # igual que el anterior

ERROR  = no se produce así (sale con código 1).
AVISO  = se puede producir, pero mira si se puede mejorar.
Las reglas son las de docs/jaula-1000.md; si cambias una, cambia las dos cosas.
"""
from __future__ import annotations

import glob, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAL_S = 2.9  # palabras por segundo de la voz clonada (medido: 001 = 2,79; 004 = 3,07)

# Escenas/acciones que arrancan EN MOVIMIENTO (el primer fotograma ya cuenta algo). Plató quieto = deslizar.
ESCENAS_QUIETAS = {"lab", "estudio", "reveal", "barco", "drill", "vaso"}
ACCIONES_MOVIMIENTO = {"caer", "rapido", "pared", "aplastar", "aplastado", "derretir", "chocar", "surf", "volar",
                       "viento", "congelar", "hervir", "saltar", "tormenta", "flotar", "sale", "encoge", "brillo"}

CONTEXTO = re.compile(r"\b(last time|previously|in our last|welcome|today we|in this video|hi |hello|hey guys|"
                      r"subscribe|before we start|let me explain|did you know)\b", re.I)
FECHA = re.compile(r"\b(1[5-9]\d\d|20\d\d|nineteen|twenty (?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|"
                   r"seventeen|eighteen|nineteen|twenty))\b", re.I)
ARRANQUE_FLOJO = re.compile(r"^(this is|these are|here is|here's|there is|there are|so,? |today|in \d|once upon)", re.I)
GIRO = re.compile(r"\b(but|until|except|problem|then|so he|so dummy|so the professor|and then|suddenly|"
                  r"turns out|here's the|the strangest|the crazy part|wrong|forgot|yet|instead|next|ruins)\b", re.I)
PROMESA = re.compile(r"\b(strangest|worst|last part|can't|won't|never|until|but|how|why|what|which|only one|"
                     r"forgot|problem)\b", re.I)
# ZONA DE FUGA (datos reales de YouTube Analytics, 10 dic. 2026, docs/jaula-1000.md §Retención): en TODOS los Shorts la
# retención cae a su peor nivel frente a Shorts parecidos entre el segundo 3 y el 15 (percentil 28-42), justo cuando el
# guion para la acción para contar contexto: historia («The Soviets drilled it…»), preparación («The Professor tied it…»),
# flash atrás («This morning…», «Last night…») o el catálogo de reglas/criaturas. El único que no cae (005) sigue
# escalando la misma acción del gancho. Los finales y el A/B funcionan (percentil 63-86): el problema es el arranque.
ATRAS = re.compile(r"\b(this morning|last night|yesterday|earlier( today)?|years? ago|minutes ago|hours ago|back then|"
                   r"it (all )?started|before (that|this)|for (almost |nearly |over |about )?(\w+ )?(years|decades)|"
                   r"here'?s the plan|the professor (wants|sends|tied|ties|decides|built|asks)|so naturally|"
                   r"every (morning|day|night)|the (common|rare|cheap) ones|was (built|dug|drilled|made)|"
                   r"(was|were) (born|founded|discovered))\b", re.I)
EXPLICA = re.compile(r"\b(because|which means|is called|are called|is made of|weighs|that's why|in other words)\b", re.I)
FUGA_S = 15        # Shorts: de 3 a 15 s, solo la acción del gancho escalando
FUGA_L = 30        # largos: los primeros 30 s, sin plató ni plan

# §9 (20-dic): arranque que habla al espectador, no del personaje
PERSONAJE_INICIO = re.compile(r"^(dummy|the professor|professor|prof\.?|otto|bolt)\b", re.I)
TU = re.compile(r"\b(you|your|you're|you'd|you'll|yourself)\b", re.I)
REGLA_MUNDO = re.compile(r"^(in this|at this|on this|everyone|nobody|every)\b", re.I)
UNIDADES = {"KM", "M", "MPH", "H", "C", "F", "FT", "KG", "TONS", "MILES", "MILE", "MILLION", "BILLION", "GOAL",
            "DEEP", "DOWN", "HIGH", "SPEED"}

VACIAS = {"the", "a", "an", "of", "in", "on", "to", "you", "your", "if", "what", "would", "and", "it", "is", "into",
          "through", "every", "at", "for", "with", "from", "that", "this", "he", "she", "they", "be", "was", "do"}


def palabras(t: str) -> list[str]:
    return re.findall(r"[a-z0-9']+", t.lower())


def clave(t: str) -> set[str]:
    return {w.rstrip("s") for w in palabras(t) if w not in VACIAS and len(w) > 2}


def estilo_miniatura(m: dict) -> str:
    """Huella del diseño de una portada: escena / duelo / paneles-N."""
    if m.get("escena"): return "escena"
    if m.get("duelo"): return "duelo"
    if m.get("paneles"): return f"paneles-{len(m['paneles'])}"
    return "texto"


def revisar(ruta: Path) -> tuple[list[str], list[str], dict]:
    ep = json.loads(ruta.read_text(encoding="utf-8"))
    L = ep.get("lineas", [])
    err, avi = [], []
    if not L:
        return ["el guion no tiene líneas"], [], {}
    largo = ep.get("tipo") == "largo"
    l1 = L[0]
    g = l1["texto"]
    n1 = len(palabras(g))
    total_pal = sum(len(palabras(l["texto"])) for l in L)
    seg = total_pal / PAL_S
    info = {"tipo": "largo" if largo else "short", "palabras": total_pal, "segundos_aprox": round(seg),
            "gancho": g, "palabras_gancho": n1}

    # ---------- comunes ----------
    if ep.get("gancho") and ep["gancho"].strip() != g.strip():
        err.append("el campo 'gancho' no coincide con la primera frase hablada")
    if ARRANQUE_FLOJO.search(g):
        err.append(f"el gancho empieza flojo («{g.split()[0]} {g.split()[1]}…»): empieza por el sujeto en plena acción "
                   "o por la afirmación imposible, no por «This is / There is / So»")
    if CONTEXTO.search(g):
        err.append("el gancho tiene relleno/contexto (saludo, «last time», «in this video»…)")
    if FECHA.search(g):
        err.append("el gancho tiene una fecha/historia: el contexto va después, nunca en los 2 primeros segundos")
    if not l1.get("pantalla"):
        err.append("la frase 1 no tiene 'pantalla' (texto grande en el primer fotograma)")
    else:
        p = l1["pantalla"]
        if len(p.split()) > 4:
            err.append(f"el texto de pantalla del gancho tiene {len(p.split())} palabras (máx. 4)")
        if clave(p) and clave(p) <= clave(g):
            avi.append("el texto de pantalla repite lo que se dice: mejor que añada algo (cifra, pregunta)")
    if l1.get("habla"):
        err.append("la frase 1 la dice un personaje: el gancho lo dice siempre el narrador")
    for l in L[1:]:
        if l.get("habla") and len(palabras(l["texto"])) > 12:
            err.append(f"línea {l['id']}: frase de personaje con más de 12 palabras")

    if not largo:
        # ---------- SHORTS ----------
        # 20-dic (datos de 25 Shorts con > 500 vistas, docs/jaula-1000.md §9): los que abren con «Dummy is / Dummy just…»
        # se quedan en un 46 % visto de media (17 Shorts); los que hablan AL ESPECTADOR o dan una regla de su mundo
        # («At this school, your…», «Saturn would float in your bathtub») llegan al 57-65 %. Y el texto de pantalla que es
        # solo una cifra («-90°C», «100 MPH ICE») no para el dedo: los mejores dicen lo que está en juego con palabras.
        num_s = int(ruta.name[:3]) if ruta.name[:3].isdigit() else 0
        if num_s >= 48:
            if PERSONAJE_INICIO.search(g):
                err.append(f"el gancho empieza por el personaje («{' '.join(g.split()[:2])}…»): nadie sabe quién es Dummy y "
                           "desliza (46 % visto). Empieza hablándole al espectador («If you… / Near a black hole, you…») "
                           "o con la regla del mundo («At this school, your…»); Dummy entra en la frase 2")
            elif not (TU.search(g) or REGLA_MUNDO.search(g)):
                err.append("el gancho no habla al espectador: tiene que llevar «you / your» o una regla del mundo "
                           "(«In this town… / At this school…»): los que lo hacen pasan del 46 % al 57-65 % visto")
            pan = l1.get("pantalla") or ""
            if len([w for w in re.findall(r"[A-Za-z']+", pan) if w.upper() not in UNIDADES]) < 2:
                err.append(f"texto de pantalla «{pan}» = solo una cifra: no dice qué está en juego. Usa 2-4 palabras que "
                           "abran la pregunta («ONE TABLE. FOREVER.», «FREE DIAMONDS?», «LIGHTER THAN WATER»)")
            if len(L) > 1 and re.match(r"^(but |then |and )?(he|his|him)\b", L[1]["texto"], re.I):
                err.append(f"línea {L[1]['id']}: «he/his» sin haber nombrado a Dummy; nómbralo en la frase 2")
        if num_s >= 59:
            # 25-dic (docs/jaula-1000.md §10): la retención relativa cae a 0,35-0,45 de los similares entre el 25 % y el
            # 40 % del vídeo (segundos 5-9). Los Shorts con el MISMO plano en todas las frases (031, 042, 051) se quedan en
            # 0,38 de media en ese tramo; con 3-4 cambios de plano, 0,44-0,47 (044: 0,58). Cada frase cambia de plano.
            for a_, b_ in zip(L, L[1:]):
                ka = (a_.get("escena"), a_.get("accion"), a_.get("momento"), a_.get("extra"))
                kb = (b_.get("escena"), b_.get("accion"), b_.get("momento"), b_.get("extra"))
                if ka == kb:
                    err.append(f"líneas {a_['id']}-{b_['id']}: mismo plano ({ka[0]}/{ka[1]}) dos frases seguidas: la gente se va "
                               "en los segundos 5-9; cambia escena, accion o momento en cada frase")
        if n1 > 14:
            err.append(f"gancho de {n1} palabras (≈{n1 / PAL_S:.1f} s): en Shorts máx. 14 (≈ 2-3 s hablando)")
        esc, ac = l1.get("escena", ""), l1.get("accion", "")
        if esc in ESCENAS_QUIETAS and ac not in ACCIONES_MOVIMIENTO:
            err.append(f"el primer plano es «{esc}» sin acción: arranca en el momento más fuerte del Short "
                       "(caída, aplastamiento, el objeto imposible), no en el plató")
        l2 = L[1]["texto"] if len(L) > 1 else ""
        if FECHA.search(l2) or CONTEXTO.search(l2):
            err.append(f"línea {L[1]['id']}: contexto/historia en el segundo 3-6; muévelo al final (el «es real» va al final)")
        # zona de fuga 3-15 s: nada de contexto, preparación, flash atrás ni catálogo; solo escalar el gancho
        t = len(palabras(g)) / PAL_S
        for l in L[1:]:
            if t >= FUGA_S:
                break
            tx, dl = l["texto"], len(palabras(l["texto"])) / PAL_S
            if ATRAS.search(tx) or l.get("recuerdo") or l.get("rotulo") or l.get("exterior"):
                err.append(f"línea {l['id']} (≈{t:.0f} s): vuelve atrás o prepara («{ATRAS.search(tx).group(0) if ATRAS.search(tx) else 'flash atrás'}») "
                           f"dentro de la zona de fuga (3-{FUGA_S} s): ahí se pierde a la mitad. Sigue la acción del gancho; "
                           "el contexto, después del segundo 15 y en media frase")
            elif l.get("escena") in ESCENAS_QUIETAS and l.get("accion") not in ACCIONES_MOVIMIENTO:
                err.append(f"línea {l['id']} (≈{t:.0f} s): plano de plató («{l.get('escena')}») en la zona de fuga (3-{FUGA_S} s)")
            elif dl > 5.5 and EXPLICA.search(tx):
                err.append(f"línea {l['id']} (≈{t:.0f} s): explicación larga ({dl:.1f} s, «{EXPLICA.search(tx).group(0)}») en la zona de fuga: "
                           "aquí tiene que PASAR algo; la explicación, en media frase y después del segundo 15")
            elif dl > 5.5:
                avi.append(f"línea {l['id']} (≈{t:.0f} s): frase de {dl:.1f} s en la zona de fuga: parte en dos (≤ 4 s cada una)")
            elif EXPLICA.search(tx):
                avi.append(f"línea {l['id']} (≈{t:.0f} s): explica («{EXPLICA.search(tx).group(0)}») en la zona de fuga: mejor que pase algo")
            t += dl
        # 14-dic (datos de 18 Shorts): la gente ve 20-30 s HAGA LO QUE HAGA el vídeo (duración media 20-29 s en Shorts de
        # 35-75 s). Un Short de 40 s se queda en ~57 % visto; uno de ≤ 25 s pasa del 90-100 % (con bucle, > 100 %), que es
        # una de las señales que YouTube compara para enseñarlo a más gente (docs/jaula-1000.md §8).
        if ep.get("formato") == "historia":
            if seg > 40:
                err.append(f"dura ≈{seg:.0f} s: en historias máx. 40 s (ideal 28-35); la media que se ve es ~30 s")
        elif seg > 28:
            err.append(f"dura ≈{seg:.0f} s: máx. 28 s (ideal 15-25); la media que se ve es 20-29 s: recorta datos, no la acción")
        elif seg > 25:
            avi.append(f"dura ≈{seg:.0f} s: ideal 15-25 s")
        # bucle (idea 3, 10-dic): en ciencia la última frase enlaza con la 1.ª → se ve 2 veces (>100 % visto)
        if ep.get("formato") != "historia" and not ep.get("eleccion") and not (clave(L[-1]["texto"]) & clave(L[0]["texto"])):
            avi.append("bucle: la última frase no repite ninguna palabra clave del gancho; que enlace con la 1.ª para que se vea 2 veces")
        # re-gancho: un giro cada ~10 s
        t, ultimo, huecos = 0.0, 0.0, []
        for l in L[1:]:
            t += len(palabras(l["texto"])) / PAL_S
            if GIRO.search(l["texto"]):
                if t - ultimo > 14:
                    huecos.append((round(ultimo), round(t)))
                ultimo = t
        if seg - ultimo > 14:
            huecos.append((round(ultimo), round(seg)))
        for a, b in huecos:
            avi.append(f"de {a} s a {b} s sin giro («but / until / problem / then…»): la gente desliza en las mesetas")
        # bucle: la última frase tiene que llevar a la primera (las HISTORIAS acaban en la elección A/B: docs/formato-historias.md)
        ult = L[-1]["texto"].strip()
        if ep.get("formato") == "historia":
            el = ep.get("eleccion") or {}
            if ep.get("parte", 1) == 1 or el:
                if not (el.get("a") and el.get("b")):
                    err.append("historia sin 'eleccion' {a, b}: la parte 1 acaba siempre con las dos opciones")
                if L[-1].get("escena") != "eleccion":
                    err.append("historia: la última línea tiene que ser la escena 'eleccion' (pantalla A/B)")
                if not re.search(r"\bcomment\b", ult, re.I):
                    err.append("historia: la última frase tiene que pedir el voto («Comment A or B»)")
            # (5 dic.) el usuario: TODO lo cuenta un narrador externo con la voz principal (sin voces de personaje)
            hab = [l["id"] for l in L if l.get("habla")]
            if hab:
                avi.append(f"historia: líneas {', '.join(hab)} con 'habla': ahora todo lo narra el narrador externo (voz principal); cuenta lo que dicen en 3ª persona")
            for a, b in huecos:
                if b - a > 8:
                    avi.append(f"historia: de {a} s a {b} s sin giro (en historias, un giro cada ≤ 8 s)")
        elif ult.endswith(".") and not (clave(ult) & clave(g)):
            err.append("no hay bucle: la última frase tiene que enlazar con la primera (acabar a media frase "
                       "o repetir su palabra clave) para que la repetición parezca continua")
        if not PROMESA.search(" ".join(l["texto"] for l in L[:2])):
            avi.append("las 2 primeras frases no abren ninguna pregunta (but / until / can't / how…)")
    else:
        # ---------- LARGOS ----------
        tit = ep.get("titulo", "")
        if len(tit) > 60:
            err.append(f"título de {len(tit)} caracteres (máx. 60; ideal ≤ 50 para que no se corte en el móvil)")
        elif len(tit) > 50:
            avi.append(f"título de {len(tit)} caracteres: ideal ≤ 50")
        if n1 > 25:
            err.append(f"primera frase de {n1} palabras: máx. 25")
        if not (clave(g) & clave(tit)):
            err.append("la primera frase no confirma el título (no comparte ninguna palabra clave): "
                       "el que hace clic tiene que oír su promesa en el segundo 1")
        # primeros 30 s
        t, abre, cierra = 0.0, False, False
        for l in L:
            if t > 30:
                break
            if CONTEXTO.search(l["texto"]):
                err.append(f"línea {l['id']} (≈{t:.0f} s): referencia a otro vídeo/relleno en los primeros 30 s "
                           "(«last time…»): el que llega nuevo no lo entiende y se va")
            if PROMESA.search(l["texto"]):
                abre = True
            t += len(palabras(l["texto"])) / PAL_S
        if not abre:
            err.append("los primeros 30 s no abren ninguna pregunta que se cierre al final")
        num0 = int(ruta.name[:3]) if ruta.name[:3].isdigit() else 0
        if num0 > 16:  # datos 10-dic: los largos pierden el 60 % en el primer medio minuto, cuando pasan al plató a explicar el plan
            t = 0.0
            for l in L[1:]:
                t += len(palabras(L[L.index(l) - 1]["texto"])) / PAL_S
                if t >= FUGA_L:
                    break
                if l.get("escena") in ("lab", "estudio") or ATRAS.search(l["texto"]):
                    err.append(f"línea {l['id']} (≈{t:.0f} s): plató/plan/historia en los primeros {FUGA_L} s; ahí se va el 60 %. "
                               "Enseña 2-3 momentos de la acción escalando y pasa al plan después")
        m = ep.get("miniatura") or {}
        txt = (m.get("texto") or "").replace("|", " ")
        if not m:
            err.append("sin 'miniatura' en el guion")
        elif ("paneles" in m and not m["paneles"]) or ("duelo" in m and len(m["duelo"]) != 2) \
                or (not any(k in m for k in ("paneles", "duelo", "escena")) and not m.get("texto")):
            err.append("la 'miniatura' está vacía (sin paneles/duelo/escena): saldría una portada NEGRA")
        elif len(txt.split()) > 4:
            err.append(f"texto de miniatura de {len(txt.split())} palabras (máx. 4)")
        elif clave(txt) and clave(txt) <= clave(tit):
            avi.append("la miniatura repite el título: tiene que añadir algo (cifra, emoción)")
        # portadas variadas (instrucción del usuario, 4 dic. 2026): cada largo nuevo cambia de diseño respecto al
        # anterior; los ya publicados (≤ 008) no se tocan
        num = int(ruta.name[:3]) if ruta.name[:3].isdigit() else 0
        if m and num > 8:
            prev = sorted(q for q in ruta.parent.glob("[0-9][0-9][0-9]-*.json") if int(q.name[:3]) < num)
            if prev:
                pm = json.loads(prev[-1].read_text(encoding="utf-8")).get("miniatura") or {}
                if estilo_miniatura(pm) == estilo_miniatura(m):
                    err.append(f"la portada usa el mismo diseño («{estilo_miniatura(m)}») que {prev[-1].stem}: alterna "
                               "escena / duelo / paneles-2 / paneles-3 (docs/portadas.md)")
        # re-gancho cada 60-90 s
        t, ultimo = 0.0, 0.0
        for l in L:
            t += len(palabras(l["texto"])) / PAL_S
            if GIRO.search(l["texto"]) or l["texto"].rstrip().endswith("?"):
                if t - ultimo > 90:
                    avi.append(f"de {ultimo / 60:.1f} a {t / 60:.1f} min sin giro ni pregunta (máx. 90 s)")
                ultimo = t
        caps = [l for l in L if l.get("capitulo")]
        if len(caps) < 3:
            avi.append("menos de 3 capítulos")
    return err, avi, info


def main(args: list[str]) -> int:
    if not args or args == ["--todos"]:
        args = sorted(glob.glob(str(ROOT / "guiones/*/[0-8]*.json")))
    fallos = 0
    for a in args:
        p = Path(a)
        err, avi, info = revisar(p)
        estado = "MAL" if err else "OK"
        print(f"\n[{estado}] {p.name}  ({info.get('tipo')}, ≈{info.get('segundos_aprox')} s)")
        print(f"   gancho: «{info.get('gancho')}»")
        for e in err:
            print(f"   ERROR  {e}")
        for w in avi:
            print(f"   aviso  {w}")
        fallos += bool(err)
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

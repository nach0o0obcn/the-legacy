"""Genera las caras publicables de The Legacy (img/caras/*.webp).

Recorta cada cabeza por su contorno real (pelo incluido) con rembg, quita el
cuello por debajo de la barbilla y exporta a 512 px con transparencia.
Lee las fotos privadas de Personajes/ (excluida de Git) y NUNCA las modifica.
Al terminar reescribe el bloque FACE_RIG de js/config.js con las nuevas
posiciones de ojos y boca (calculadas a partir de las anteriores).

Uso:  python -m venv venv && venv/Scripts/pip install "rembg[cpu]" pillow
      venv/Scripts/python tools/cutout-faces.py
"""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'img' / 'caras'
N = 512                 # tamaño del lienzo
FACE_H = 0.60           # alto del óvalo de la cara (frente-barbilla) respecto al lienzo
CHIN_V = 0.84           # la barbilla queda a esta altura
FACE_CY = CHIN_V - FACE_H / 2

# id => foto, x, y, w, h (óvalo de la cara en una vista de 160 x 160 con la foto centrada)
FACES = {
  'nacho': 'Nachoo|68|75|71|99', 'nacho_laugh': 'Naccho|74|69|70|104', 'nacho_alt': 'Nachoooo|75|68|72|109', 'nacho_win': 'Nacho|70|70|69|98',
  'mich': 'Miich |75|65|84|102', 'mich_laugh': 'Michhi|75|61|56|71', 'mich_alt': 'Michhh|70|48|53|69', 'mich_win': 'Michelle|81|58|79|99',
  'anais': 'Anaiis|72|59|59|87', 'anais_laugh': 'Anais|77|65|91|125', 'anais_alt': 'anasiss|74|60|75|99', 'anais_win': 'Anaiss|80|62|60|93',
  'wessel': 'Wessel|92|73|87|130', 'wessel_laugh': 'Wesss|74|52|67|92', 'wessel_alt': 'Wessell|85|23|21|35', 'wessel_win': 'Weeesel|79|28|21|33',
  'paul': 'Paul|77|67|73|98', 'paul_laugh': 'Paul sin barba|73|69|87|121', 'paul_alt': 'Paulrock|89|65|76|108', 'paul_win': 'Paul roquero|71|52|63|82',
  'anastasia': 'Anastasia|75|60|66|89', 'anastasia_laugh': 'Anast|90|62|70|94', 'anastasia_alt': 'Anas|80|54|102|108', 'anastasia_win': 'anastasia violi|79|34|35|54',
  'luuk': 'Luuuks|81|73|84|103', 'luuk_laugh': 'Luuk|84|54|64|78', 'luuk_alt': 'Luuks|86|56|84|106', 'luuk_win': 'Luukkk|78|44|55|76',
  'emma': 'Emma|75|37|39|47', 'emma_laugh': 'Dina|75|39|38|33', 'emma_alt': 'Emma Dina|77|36|39|36', 'emma_win': 'Emmaaa|71|29|39|46',
  'vic': 'Vic tio|80|76|78|101',
}

# Rig anterior (lienzo de 256 con el óvalo de 128x152 escalado k): se traduce al nuevo lienzo.
K_OLD = 0.72 * 256 / 150
OX_OLD = (256 - 128 * K_OLD) / 2
OY_OLD = 0.08 * 256 - 1 * K_OLD

def old_rig():
    src = (ROOT / 'js' / 'config.js').read_text(encoding='utf-8')
    rig = {}
    pat = re.compile(r"^\s*(\w+):\s*R\(\[([\d.]+),\s*([\d.]+)\],\s*\[([\d.]+),\s*([\d.]+)\],\s*\[([\d.]+),\s*([\d.]+)\],\s*([\d.]+),\s*'(#[0-9a-f]{6})'(?:,\s*(\{[^}]*\}))?\)", re.M)
    for m in pat.finditer(src):
        v = [float(x) for x in m.groups()[1:8]]
        rig[m.group(1)] = dict(e1=v[0:2], e2=v[2:4], m=v[4:6], mw=v[6], skin=m.group(9), extra=m.group(10) or '')
    return rig

# Modelo por cara: u2net_human_seg por defecto; isnet-general-use donde separa mejor el fondo
MODEL_FOR = {k: 'isnet-general-use' for k in ['mich_win', 'anais_alt', 'paul_win', 'luuk', 'luuk_alt', 'emma', 'emma_win', 'wessel_alt', 'vic']}
# Fotos con fondo pegado al pelo: contorno de cabeza más ajustado
TIGHT = {'nacho_win', 'anastasia_laugh', 'anastasia_alt', 'emma_laugh', 'emma_alt'}

def main(model, only=None, out=None):
    global OUT
    if out: OUT = Path(out); OUT.mkdir(parents=True, exist_ok=True)
    sessions = {}
    rigs, new_rigs = old_rig(), {}
    for fid, spec in FACES.items():
        if only and fid not in only: continue
        m = model if only else MODEL_FOR.get(fid, model)
        session = sessions.get(m) or sessions.setdefault(m, new_session(m))
        name, x, y, w, h = spec.split('|'); x, y, w, h = map(float, (x, y, w, h))
        photo = ImageOps.exif_transpose(Image.open(ROOT / 'Personajes' / f'{name}.jpg')).convert('RGB')
        W, H = photo.size
        f = max(W, H) / 160
        cx, cy, fw, fh = W / 2 + (x - 80) * f, H / 2 + (y - 80) * f, w * f, h * f
        s = FACE_H * N / fh                      # foto -> lienzo (sin deformar)
        # zona de trabajo alrededor de la cabeza
        half = N / s / 2
        box = (cx - half, cy - FACE_CY * N / s, cx + half, cy + (1 - FACE_CY) * N / s)
        region = Image.new('RGB', (round(box[2] - box[0]), round(box[3] - box[1])), (128, 128, 128))
        region.paste(photo, (-round(box[0]), -round(box[1])))
        mask = remove(region, session=session, only_mask=True, post_process_mask=True)
        cut = region.copy(); cut.putalpha(mask)
        cut = cut.resize((N, N), Image.LANCZOS)
        # forma de cabeza: arriba se queda el pelo; por debajo del centro de la cara, solo hasta la barbilla
        shape = Image.new('L', (N, N), 0)
        d = ImageDraw.Draw(shape)
        fcx, fcy, rx, ry = N / 2, FACE_CY * N, fw * s / 2, fh * s / 2
        d.rectangle((0, 0, N, fcy), fill=255)
        d.ellipse((fcx - rx * 1.12, fcy - ry * 1.04, fcx + rx * 1.12, fcy + ry * 1.04), fill=255)
        shape = shape.filter(ImageFilter.GaussianBlur(N / 256))
        # el pelo no puede ir más allá de un óvalo amplio (evita otras personas u objetos)
        outer = Image.new('L', (N, N), 0)
        ow, oh = (rx * 1.16, ry * 1.34) if fid in TIGHT else (max(rx * 1.42, ry * 0.98), ry * 1.72)
        ImageDraw.Draw(outer).ellipse((fcx - ow, fcy - oh, fcx + ow, fcy + ry * 1.6), fill=255)
        outer = outer.filter(ImageFilter.GaussianBlur(N / 90))
        a = cut.getchannel('A')
        a = Image.composite(a, Image.new('L', (N, N), 0), shape)
        a = Image.composite(a, Image.new('L', (N, N), 0), outer)
        a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))   # sin halo claro en el borde
        rgb = cut.convert('RGB')
        rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
        rgb = ImageEnhance.Color(rgb).enhance(1.06)
        rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
        out = rgb.convert('RGBA'); out.putalpha(a)
        out.save(OUT / f'{fid}.webp', 'WEBP', quality=90, method=6)
        # nuevo rig: viejo lienzo (256) -> vista 160 -> foto -> nuevo lienzo
        def conv(u, v):
            vx = (x - w / 2) + (u * 256 - OX_OLD) / (128 * K_OLD) * w
            vy = (y - h / 2) + (v * 256 - OY_OLD) / (152 * K_OLD) * h
            px, py = W / 2 + (vx - 80) * f, H / 2 + (vy - 80) * f
            return [round(0.5 + (px - cx) * s / N, 3), round(FACE_CY + (py - cy) * s / N, 3)]
        r = rigs[fid]
        bbox = a.point(lambda p: 255 if p > 128 else 0).getbbox() or (0, 0, N, N)
        new_rigs[fid] = dict(e1=conv(*r['e1']), e2=conv(*r['e2']), m=conv(*r['m']),
                             mw=round(r['mw'] * 256 / (128 * K_OLD) * w * f * s / N, 3),
                             chin=conv(0.5, 0.79)[0], top=round(bbox[1] / N, 3), skin=r['skin'], extra=r['extra'])
        print('ok', fid, flush=True)
    if only: return
    # reescribe FACE_RIG en js/config.js
    lines = []
    for fid, r in new_rigs.items():
        inner = r['extra'].strip()[1:-1].strip() if r['extra'] else ''
        inner = re.sub(r'\b(chin|top):\s*(\[[^\]]*\]|[\d.]+),?\s*', '', inner).strip().strip(',')
        opts = f"chin: [{r['chin']}, {CHIN_V}], top: {r['top']}" + (', ' + inner if inner else '')
        lines.append(f"  {fid}:{' ' * (16 - len(fid))}R({json.dumps(r['e1'])}, {json.dumps(r['e2'])}, {json.dumps(r['m'])}, {r['mw']}, '{r['skin']}', {{ {opts} }}),")
    cfg = ROOT / 'js' / 'config.js'
    src = cfg.read_text(encoding='utf-8')
    start = src.index('const FACE_RIG = {') + len('const FACE_RIG = {\n')
    end = src.index('};', start)
    cfg.write_text(src[:start] + '\n'.join(lines) + '\n' + src[end:], encoding='utf-8')
    print('rig actualizado')

if __name__ == '__main__':
    # uso: cutout-faces.py [modelo] [ids,separados,por,comas carpeta_de_prueba]
    a = sys.argv[1:]
    main(a[0] if a else 'u2net_human_seg', set(a[1].split(',')) if len(a) > 1 else None, a[2] if len(a) > 2 else None)

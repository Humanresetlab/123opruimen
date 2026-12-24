"""Maakt het logo, het favicon en de proefillustraties opnieuw aan.

Gebruik: pip install fonttools brotli && python3 scripts/maak-logo.py
De letters worden omgezet naar vormen, zodat het logo overal gelijk is.
"""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
FONT = instantiateVariableFont(TTFont(PUB / "fonts/inter-latin.woff2"), {"wght": 800})
GLYPHS, CMAP, UPM = FONT.getGlyphSet(), FONT.getBestCmap(), FONT["head"].unitsPerEm
GROEN, DIEP, INKT = "#39d96f", "#159a43", "#0e1310"


def tekst(s, x, y, size, fill, track=0.0):
    schaal = size / UPM
    pen = SVGPathPen(GLYPHS, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    for ch in s:
        g = GLYPHS[CMAP[ord(ch)]]
        g.draw(TransformPen(pen, (schaal, 0, 0, -schaal, x, y)))
        x += g.width * schaal + track * size
    return f'<path fill="{fill}" d="{pen.getCommands()}"/>', x


def doos(x, y, kleur, tape):
    return (f'<rect x="{x}" y="{y}" width="44" height="40" rx="7" fill="{kleur}"/>'
            f'<path d="M{x+16} {y}h12v15l-6-4-6 4z" fill="{tape}"/>')


def beeldmerk(tape=INKT):
    """Drie netjes gestapelde dozen: 1, 2, 3."""
    return doos(28, 6, GROEN, tape) + doos(4, 50, DIEP, tape) + doos(52, 50, GROEN, tape)


def logo(kleur, accent, tape):
    a, x = tekst("123", 116, 68, 52, accent, -0.02)
    b, eind = tekst("Opruimen", x + 13, 68, 52, kleur, -0.025)
    return beeldmerk(tape) + a + b, eind


def svg(inhoud, w, h, titel):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" role="img" aria-label="{titel}">'
            f'<title>{titel}</title>{inhoud}</svg>\n')


def schrijf(pad, s):
    (PUB / pad).write_text(s, encoding="utf-8")


licht, B = logo("#ffffff", GROEN, INKT)
donker, _ = logo(INKT, DIEP, "#ffffff")
B = round(B + 3)
schrijf("logo.svg", svg(licht, B, 96, "123 Opruimen"))
schrijf("logo-donker.svg", svg(donker, B, 96, "123 Opruimen"))
schrijf("favicon.svg", svg(f'<rect width="100" height="100" rx="22" fill="{INKT}"/><g transform="translate(14 16) scale(.72)">{beeldmerk()}</g>', 100, 100, "123 Opruimen"))


def verhuisdoos(x, y, w, h):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="#d3a56f"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h*.24:.1f}" rx="5" fill="#c1915a"/>'
            f'<rect x="{x+w*.41:.1f}" y="{y}" width="{w*.18:.1f}" height="{h*.42:.1f}" fill="#ecd3b1"/>')


def wiel(x):
    return f'<circle cx="{x}" cy="566" r="50" fill="#151a17"/><circle cx="{x}" cy="566" r="25" fill="#c5cec8"/><circle cx="{x}" cy="566" r="9" fill="#5b655f"/>'


def verhuizer(x, huid, haar, met_doos):
    """Eenvoudige figuur zonder gezicht, voeten op y=616."""
    s = (f'<g transform="translate({x} 0)">'
         '<path d="M-26 480h52l3 128H6L0 506l-6 102h-23z" fill="#26302a"/>'
         '<path d="M-31 600h28v16h-36q0-13 8-16zM3 600h28q8 3 8 16H3z" fill="#0e1310"/>'
         f'<rect x="-9" y="342" width="18" height="30" fill="{huid}"/>'
         f'<path d="M-36 384q4-20 24-22h24q20 2 24 22l-4 104h-64z" fill="{DIEP}"/>'
         f'<circle cx="0" cy="322" r="27" fill="{huid}"/>'
         f'<path d="M-29 322q-3-34 29-35 32 1 29 35-8-17-29-17t-29 17z" fill="{haar}"/>')
    if met_doos:
        s += (verhuisdoos(-52, 396, 104, 78)
              + f'<path d="M-35 380q-24 22-23 74l12 10" fill="none" stroke="{DIEP}" stroke-width="21" stroke-linecap="round"/>'
              + f'<path d="M35 380q24 22 23 74l-12 10" fill="none" stroke="{DIEP}" stroke-width="21" stroke-linecap="round"/>'
              + f'<circle cx="-46" cy="464" r="11" fill="{huid}"/><circle cx="46" cy="464" r="11" fill="{huid}"/>')
    else:
        s += (f'<path d="M-34 384q-17 38-13 82" fill="none" stroke="{DIEP}" stroke-width="20" stroke-linecap="round"/><circle cx="-47" cy="476" r="11" fill="{huid}"/>'
              f'<path d="M33 384q30-10 30-62" fill="none" stroke="{DIEP}" stroke-width="20" stroke-linecap="round"/><circle cx="63" cy="310" r="11" fill="{huid}"/>')
    return s + "</g>"


zijkant, _ = logo(INKT, DIEP, "#ffffff")
wagen = f'''<rect width="1200" height="720" fill="#dfeee4"/>
<circle cx="930" cy="190" r="250" fill="#cbe6d4"/>
<path d="M0 470h90V330h120v-70h130v210h70V360h150v110h640v250H0z" fill="#c3dfcd"/>
<rect y="600" width="1200" height="120" fill="#a9cbb5"/><rect y="600" width="1200" height="8" fill="#94bca2"/>
<ellipse cx="560" cy="616" rx="470" ry="15" fill="#7fa98e"/>
<rect x="150" y="184" width="570" height="350" rx="10" fill="#fff"/><path d="M150 500h570v34H150z" fill="{GROEN}"/>
<rect x="150" y="184" width="14" height="350" fill="#d9e2dc"/><rect x="706" y="184" width="14" height="350" fill="#d9e2dc"/>
<g transform="translate(200 287) scale({470/B:.3f})">{zijkant}</g>
<path d="M728 298h116q24 0 36 22l54 96q10 18 10 40v88H728z" fill="{DIEP}"/>
<path d="M764 326h78q13 0 20 12l42 76H764z" fill="#e9f6ee"/><path d="M764 414V326h34l-18 88z" fill="#fff"/>
<rect x="760" y="438" width="36" height="8" rx="4" fill="#0c6b2d"/><rect x="918" y="466" width="26" height="28" rx="6" fill="#fff3bf"/>
<rect x="150" y="534" width="800" height="24" rx="6" fill="#26302a"/>{wiel(290)}{wiel(848)}
{verhuisdoos(58, 540, 92, 76)}{verhuisdoos(70, 474, 72, 66)}
{verhuizer(998, "#c98f64", "#2a1c14", True)}{verhuizer(1108, "#efc09a", "#7a4a25", False)}'''
schrijf("img/proef-bakwagen.svg", svg(wagen, 1200, 720, "Getekende bakwagen van 123 Opruimen met twee verhuizers"))
contact = f'''<rect width="800" height="1000" fill="#dfeee4"/><circle cx="400" cy="470" r="330" fill="#c3dfcd"/>
<path d="M210 520q-20-300 190-300t190 300l-40 120H250z" fill="#5a3520"/>
<path d="M345 560h110v130H345z" fill="#dba47c"/>
<path d="M90 1000q0-250 210-300l100 60 100-60q210 50 210 300z" fill="{DIEP}"/><path d="M300 700l100 110 100-110-38-22-62 50-62-50z" fill="#fff"/>
<ellipse cx="400" cy="450" rx="118" ry="150" fill="#efc09a"/>
<path d="M275 450q-8-170 130-172 128 2 122 172-30-90-90-116-60 60-162 116z" fill="#6d4128"/>
<path d="M352 520q48 44 96 0-10 44-48 44t-48-44z" fill="#fff"/><circle cx="354" cy="446" r="10" fill="#33211a"/><circle cx="446" cy="446" r="10" fill="#33211a"/>
<path d="M330 420q22-16 46-4M424 416q24-12 46 4" fill="none" stroke="#6d4128" stroke-width="8" stroke-linecap="round"/>
<path d="M262 440q0-190 138-190t138 190" fill="none" stroke="{INKT}" stroke-width="16"/><rect x="244" y="420" width="36" height="84" rx="16" fill="{INKT}"/><rect x="520" y="420" width="36" height="84" rx="16" fill="{INKT}"/>
<path d="M262 500q4 86 92 84" fill="none" stroke="{INKT}" stroke-width="9"/><rect x="346" y="574" width="38" height="18" rx="9" fill="{INKT}"/>
<g transform="translate(520 850) scale(.75)">{beeldmerk("#159a43").replace(DIEP, "#ffffff")}</g>'''
schrijf("img/proef-contact.svg", svg(contact, 800, 1000, "Getekende medewerker met headset"))
kamer = f'''<rect width="1000" height="800" fill="#e6f1ea"/><rect y="620" width="1000" height="180" fill="#c9ab84"/><rect y="608" width="1000" height="14" fill="#fff"/>
<path d="M0 680h1000M0 740h1000M180 622v58M520 622v58M820 622v58M340 680v60M690 680v60M120 740v60M560 740v60M880 740v60" stroke="#b8976d" stroke-width="3"/>
<rect x="560" y="130" width="300" height="300" rx="6" fill="#fff"/><rect x="578" y="148" width="126" height="264" fill="#bfe3f2"/><rect x="716" y="148" width="126" height="264" fill="#bfe3f2"/>
<circle cx="800" cy="200" r="24" fill="#fff3bf"/><path d="M578 360q60-50 126-10v62H578zM716 345q70-40 126 10v57H716z" fill="#9fd0ae"/>
<path d="M600 622l70-190h180l40 190z" fill="#fff" opacity=".25"/>
{verhuisdoos(110, 500, 190, 150)}{verhuisdoos(130, 380, 150, 120)}{verhuisdoos(320, 540, 140, 110)}
<path d="M690 660v-86q0-26 24-26h150q24 0 24 26v86z" fill="{DIEP}"/><rect x="668" y="600" width="240" height="66" rx="18" fill="{GROEN}"/><path d="M690 664v22M886 664v22" stroke="#0e1310" stroke-width="10" stroke-linecap="round"/>'''
schrijf("img/proef-kamer.svg", svg(kamer, 1000, 800, "Getekende opgeruimde kamer met verhuisdozen"))

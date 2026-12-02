#!/usr/bin/env python3
"""Build /lemmikkiapu/index.html (FI/SV/EN partner page) from fi.json, sv.json, en.json.

  python3 docs/lemmikkiapu-page/build.py [--draft]

--draft uses en_master.json for any missing language file (layout preview only).
Copy lives ONLY in the JSON files; edit them, then rebuild. Same family as /kissatalo/ and /vesy/.
"""
import html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LANGS = ('fi', 'sv', 'en')
draft = '--draft' in sys.argv

T = {}
for lg in LANGS:
    p = os.path.join(HERE, f'{lg}.json')
    if not os.path.exists(p):
        if not draft:
            sys.exit(f'missing {p} (use --draft for a layout preview)')
        p = os.path.join(HERE, 'en_master.json')
    T[lg] = json.load(open(p, encoding='utf-8'))

# Small UI words that are not part of the reviewed copy.
UI = {
    'fi': {'caption': 'Kuvituskuva', 'copy': 'Kopioi', 'copied': 'Kopioitu', 'iban': 'Tilinumero',
           'x_alt': 'Eläinklinikka Saari ja Vähävaraisten lemmikkiapu ry', 'steps_label': 'Vaihe'},
    'sv': {'caption': 'Illustrationsbild', 'copy': 'Kopiera', 'copied': 'Kopierat', 'iban': 'Kontonummer',
           'x_alt': 'Djurklinik Saari och Vähävaraisten lemmikkiapu ry', 'steps_label': 'Steg'},
    'en': {'caption': 'Illustration', 'copy': 'Copy', 'copied': 'Copied', 'iban': 'Account (IBAN)',
           'x_alt': 'Eläinklinikka Saari and Vähävaraisten lemmikkiapu ry', 'steps_label': 'Step'},
}

keys = set(T['en'])
for lg in LANGS:
    missing = keys - set(T[lg])
    if missing:
        sys.exit(f'{lg}: missing keys {sorted(missing)}')

e = html.escape

def tri(tag, key, cls='', attrs=''):
    """One element per language; FI visible by default."""
    out = []
    for lg in LANGS:
        c = (cls + ' ' if cls else '') + ('show' if lg == 'fi' else '')
        c = c.strip()
        out.append(f'<{tag}{" class=" + chr(34) + c + chr(34) if c else ""} data-lang="{lg}"{attrs}>{e(T[lg][key])}</{tag}>')
    return ''.join(out)

def span(key, src=T):
    return ''.join(f'<span{" class=" + chr(34) + "show" + chr(34) if lg == "fi" else ""} data-lang="{lg}">{e(src[lg][key])}</span>' for lg in LANGS)

def span_c(key, cls):
    return ''.join(f'<span class="{cls}{" show" if lg == "fi" else ""}" data-lang="{lg}">{e(T[lg][key])}</span>' for lg in LANGS)

def ui(key):
    return ''.join(f'<span{" class=" + chr(34) + "show" + chr(34) if lg == "fi" else ""} data-lang="{lg}">{e(UI[lg][key])}</span>' for lg in LANGS)

def h1():
    return ''.join(
        f'<span{" class=" + chr(34) + "show" + chr(34) if lg == "fi" else ""} data-lang="{lg}">'
        f'{e(T[lg]["hero_h1_before_em"])} <em>{e(T[lg]["hero_h1_em"])}</em></span>' for lg in LANGS)

FI = T['fi']
URL = 'https://elainklinikkasaari.fi/lemmikkiapu/'
OG = 'https://elainklinikkasaari.fi/lemmikkiapu/assets/lemmikkiapu-og.jpg'
IBAN = 'FI97 4212 0040 0596 81'
APPLY = 'https://lemmikkiapu.info/hae-apua.php'

ICON = {
    'heart': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>',
    'member': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.8-3.9 3.6-6 7.2-6s6.4 2.1 7.2 6"/></svg>',
    'hands': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11m0-1.5V5a1.5 1.5 0 0 1 3 0v4.5m0 0V6a1.5 1.5 0 0 1 3 0v6.5c0 4-2.6 7.5-6.5 7.5-2.4 0-3.9-1-5.3-3L3.6 14a1.6 1.6 0 0 1 2.5-2l.9 1"/></svg>',
    'building': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 20.5V6.8L12 3.5l7.5 3.3v13.7"/><path d="M9 20.5v-4.5h6v4.5M8.5 9.5h1M14.5 9.5h1M8.5 13h1M14.5 13h1M3 20.5h18"/></svg>',
    'check': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    'cross': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    'phone': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.8 9 3.5l1.6 4.2-2 1.4a11 11 0 0 0 6.3 6.3l1.4-2 4.2 1.6-.3 2.4a2 2 0 0 1-2.2 1.7C10.6 18.4 5.6 13.4 4.9 6a2 2 0 0 1 1.7-2.2Z"/></svg>',
    'arrow': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg>',
    'globe': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5s1-6.1 3.4-8.5Z"/></svg>',
    'mail': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    'fb': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5h2.5V5H14c-2.2 0-3.5 1.5-3.5 3.8V11H8v3.5h2.5V21H14v-6.5h2.6l.4-3.5h-3V9.2c0-.5.3-.7 1-.7Z"/></svg>',
    'ig': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="16.8" cy="7.2" r=".6"/></svg>',
}

def step(n):
    return f'''      <li class="step reveal">
        <span class="step-n" aria-hidden="true">{n}</span>
        {tri("h3", f"step{n}_t")}
        {tri("p", f"step{n}_p")}
      </li>'''

def card(n, icon):
    return f'''      <div class="card reveal">
        <div class="ic">{ICON[icon]}</div>
        {tri("h3", f"card{n}_t")}
        {tri("p", f"card{n}_p")}
      </div>'''

def li(key, icon):
    return f'<li><span class="mk">{ICON[icon]}</span>{span(key)}</li>'

page = f'''<!DOCTYPE html>
<!-- Built by docs/lemmikkiapu-page/build.py from fi.json / sv.json / en.json. Edit the JSON, not this file. -->
<html lang="fi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="{e(FI['meta_description'])}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="{e(FI['meta_title'])}">
<meta property="og:description" content="{e(FI['meta_description'])}">
<meta property="og:image" content="{OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fi_FI">
<meta property="og:site_name" content="Eläinklinikka Saari">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(FI['meta_title'])}">
<meta name="twitter:description" content="{e(FI['meta_description'])}">
<meta name="twitter:image" content="{OG}">
<link rel="icon" type="image/png" href="/images/favicon-icon.png">
<title>{e(FI['meta_title'])}</title>
<link rel="preload" as="image" href="assets/lemmikkiapu-dog.webp" type="image/webp" fetchpriority="high">
<style>
/* Fonts served from this site (no request to Google): Fraunces for headings, Inter for text. */
@font-face{{font-family:'Fraunces';font-style:normal;font-weight:400 700;font-display:swap;src:url('/fonts/fraunces-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}}
@font-face{{font-family:'Fraunces';font-style:normal;font-weight:400 700;font-display:swap;src:url('/fonts/fraunces-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}}
@font-face{{font-family:'Inter';font-style:normal;font-weight:400 800;font-display:swap;src:url('/fonts/inter-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}}
@font-face{{font-family:'Inter';font-style:normal;font-weight:400 800;font-display:swap;src:url('/fonts/inter-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}}
</style>
<style>
  /* Same family as /kissatalo/ and /vesy/. This page's own accent = winter dusk (the blue of
     the window in the hero photo) with lamplight amber, so the page reads quiet and warm. */
  :root{{
    --pink:#E58DB4; --pink-dark:#c97a9d; --pink-text:#9e3468; --pink-light:#fdf2f7;
    --dusk:#22375a; --dusk-2:#2f4a74; --dusk-light:#eef2f8; --dusk-line:#d6deea;
    --lamp:#e0a458; --lamp-text:#8f5f1f; --lamp-light:#fbf2e3;
    --urgent:#b42318; --urgent-ink:#8f1d14; --urgent-wash:#fef3f2;
    --cream:#fbf7f3; --ink:#1a1a2e; --ink-soft:#4a4a5e; --muted:#6a6a7c; --border:#ece6e0; --white:#fff;
    --shadow:0 18px 50px rgba(30,30,50,.10); --shadow-sm:0 6px 22px rgba(30,30,50,.07);
    --serif:'Fraunces',Georgia,'Times New Roman',serif;
    --sans:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
    --max:1140px; --ease:cubic-bezier(.2,.7,.2,1);
  }}
  *,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
  html{{scroll-behavior:smooth;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}}
  body{{font-family:var(--sans);color:var(--ink);line-height:1.65;background:var(--cream);overflow-x:hidden}}
  img{{max-width:100%;height:auto;display:block}}
  a{{color:inherit}}
  svg{{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}}
  :focus-visible{{outline:3px solid var(--pink);outline-offset:3px;border-radius:6px}}

  /* ---------- header ---------- */
  header.bar{{position:sticky;top:0;z-index:50;background:rgba(251,247,243,.86);backdrop-filter:blur(14px);border-bottom:1px solid var(--border)}}
  .bar-inner{{max-width:var(--max);margin:0 auto;padding:.85rem 1.5rem;display:flex;align-items:center;justify-content:space-between;gap:1rem}}
  a.brand{{display:flex;align-items:center;gap:.7rem;text-decoration:none;font-weight:700;font-size:.98rem}}
  .brand img{{height:42px;width:auto;flex:none}}
  .brand .tag{{display:none;font-weight:500;color:var(--muted);font-size:.72rem;letter-spacing:.02em;line-height:1.2}}
  .brand .tag.show{{display:block}}
  .bar-right{{display:flex;align-items:center;gap:.7rem}}
  .backbtn{{display:inline-flex;align-items:center;font-weight:600;font-size:.82rem;color:var(--ink-soft);text-decoration:none;padding:.42rem .85rem;border:1px solid var(--border);border-radius:999px;background:var(--white);transition:.2s;white-space:nowrap}}
  .backbtn:hover{{color:var(--ink);border-color:var(--pink)}}
  .langs{{display:flex;gap:.25rem;background:var(--white);border:1px solid var(--border);border-radius:999px;padding:.25rem}}
  .langs button{{border:0;background:transparent;cursor:pointer;font-family:inherit;font-weight:600;font-size:.8rem;color:var(--muted);padding:.35rem .8rem;border-radius:999px;transition:.2s}}
  .langs button:hover{{color:var(--ink)}}
  .langs button.active{{background:var(--ink);color:#fff}}

  /* ---------- shared ---------- */
  .wrap{{max-width:var(--max);margin:0 auto;padding:0 1.5rem}}
  section{{position:relative}}
  .eyebrow{{display:inline-flex;align-items:center;gap:.5rem;font-weight:700;font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;color:var(--pink-text);margin-bottom:1rem}}
  .eyebrow::before{{content:"";width:26px;height:2px;background:var(--pink);border-radius:2px}}
  h1,h2,h3{{font-family:var(--serif);font-weight:600;letter-spacing:-.015em;line-height:1.08}}
  h2{{font-size:clamp(1.9rem,4vw,2.9rem);margin-bottom:1rem;text-wrap:balance}}
  .lead{{font-size:clamp(1.05rem,1.6vw,1.22rem);color:var(--ink-soft);max-width:60ch}}
  .sec{{padding:clamp(3.5rem,8vw,6rem) 0}}
  .sec-alt{{background:var(--white)}}
  .btn{{display:inline-flex;align-items:center;gap:.55rem;font-weight:600;font-size:.95rem;padding:.9rem 1.5rem;border-radius:999px;text-decoration:none;transition:.25s var(--ease);cursor:pointer;border:0;font-family:inherit}}
  .btn svg{{width:18px;height:18px}}
  .btn-primary{{background:var(--ink);color:#fff}}
  .btn-primary:hover{{background:#000;transform:translateY(-2px)}}
  .btn-ghost{{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}}
  .btn-ghost:hover{{background:var(--ink);color:#fff}}

  /* ---------- hero ---------- */
  .hero{{padding:clamp(3.2rem,8vw,6.5rem) 0 clamp(3rem,7vw,5.5rem);overflow:hidden;
    background:radial-gradient(1000px 480px at 85% -10%,rgba(47,74,116,.16),transparent 62%),
               radial-gradient(900px 520px at -8% 20%,rgba(224,164,88,.18),transparent 60%)}}
  .hero .wrap{{display:grid;grid-template-columns:1.12fr .88fr;gap:clamp(2rem,5vw,4.5rem);align-items:center}}
  .hero h1{{font-size:clamp(2.35rem,5.2vw,3.9rem);margin-bottom:1.4rem;text-wrap:balance}}
  .hero h1 em{{font-style:italic;color:var(--pink-text)}}
  .hero-cta{{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:2rem}}
  .hero-card{{background:var(--white);border-radius:26px;box-shadow:var(--shadow);overflow:hidden;border:1px solid var(--border)}}
  .hero-photo{{position:relative;aspect-ratio:4/5;max-height:560px;overflow:hidden;background:var(--dusk)}}
  .hero-photo img{{width:100%;height:100%;object-fit:cover;object-position:50% 62%}}
  .hero-photo figcaption{{position:absolute;right:.8rem;bottom:.7rem;font-size:.75rem;font-weight:600;letter-spacing:.04em;color:rgba(255,255,255,.85);background:rgba(20,28,44,.45);padding:.2rem .55rem;border-radius:999px}}
  .hero-card-body{{padding:1.3rem 1.4rem;display:flex;align-items:center;justify-content:center;gap:1.1rem}}
  .hero-card-body img{{height:64px;width:auto}}
  .hero-card-body .x{{font-family:var(--serif);font-size:1.5rem;color:var(--pink-text);font-style:italic;flex:none}}
  .wordmark{{font-family:var(--serif);font-weight:600;color:var(--dusk);line-height:1.38;font-size:1.06rem;letter-spacing:-.01em}}
  .wordmark small{{display:block;font-family:var(--sans);font-weight:600;font-size:.7rem;line-height:1.5;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-top:.25rem}}

  /* ---------- about ---------- */
  .split{{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(2rem,5vw,4rem);align-items:center}}
  .body-copy p{{margin-bottom:1rem;color:var(--ink-soft);font-size:1.04rem}}
  .motto{{border-radius:22px;background:var(--dusk);color:#fff;padding:clamp(1.8rem,4vw,2.6rem);position:relative;overflow:hidden}}
  .motto::after{{content:"";position:absolute;left:-40px;bottom:-70px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(224,164,88,.35),transparent 70%)}}
  .motto q{{display:block;font-family:var(--serif);font-style:italic;font-size:clamp(1.5rem,2.6vw,2rem);line-height:1.2;quotes:"\\201D" "\\201D";position:relative}}
  .motto q::before{{color:var(--lamp)}} .motto q::after{{color:var(--lamp)}}
  .motto .by{{display:block;margin-top:1rem;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#c8d2e2;font-weight:600;position:relative}}
  .ticks{{list-style:none;margin:1.6rem 0 0;display:grid;gap:.75rem}}
  .ticks li{{display:flex;gap:.75rem;align-items:flex-start;font-size:1rem;color:var(--ink-soft)}}
  .ticks .mk{{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;margin-top:.12rem;background:var(--dusk-light);color:var(--dusk-2);padding:5px}}

  /* ---------- partnership highlight ---------- */
  .highlight{{background:linear-gradient(135deg,var(--pink),var(--pink-dark));color:var(--ink);border-radius:30px;padding:clamp(2.2rem,5vw,3.5rem);box-shadow:var(--shadow);position:relative;overflow:hidden}}
  .highlight::after{{content:"";position:absolute;right:-60px;bottom:-60px;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.12)}}
  .highlight .eyebrow{{color:var(--ink)}} .highlight .eyebrow::before{{background:var(--ink)}}
  .highlight h2,.highlight p{{color:var(--ink);position:relative}}
  .highlight p{{font-size:1.1rem;max-width:64ch}}
  .highlight .pill{{display:inline-block;margin-top:1.5rem;background:#fff;color:var(--pink-text);font-weight:700;padding:.7rem 1.3rem;border-radius:999px;font-size:.95rem;position:relative}}

  /* ---------- steps: the route from a form to the vet's table ---------- */
  .steps{{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:1.4rem;margin-top:2.8rem;position:relative;counter-reset:s}}
  .steps::before{{content:"";position:absolute;left:12%;right:12%;top:27px;border-top:2px dashed var(--dusk-line)}}
  .step{{position:relative;text-align:center;padding:0 .4rem}}
  .step-n{{display:grid;place-items:center;width:56px;height:56px;margin:0 auto 1.1rem;border-radius:50%;background:var(--white);border:2px solid var(--dusk);color:var(--dusk);font-family:var(--serif);font-size:1.45rem;font-weight:600;position:relative;box-shadow:0 0 0 8px var(--white)}}
  .step:last-child .step-n{{background:var(--pink);border-color:var(--pink);color:var(--ink)}}
  .step h3{{font-size:1.12rem;margin-bottom:.45rem}}
  .step p{{font-size:.94rem;color:var(--ink-soft)}}

  /* ---------- need help ---------- */
  .need{{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;margin-top:2.4rem}}
  .need-box{{border-radius:22px;padding:1.6rem 1.6rem 1.4rem;border:1px solid var(--border);background:var(--white)}}
  .need-box.yes{{border-color:var(--dusk-line)}}
  .need-box h3{{font-size:1.2rem;margin-bottom:1rem}}
  .need-box ul{{list-style:none;display:grid;gap:.7rem}}
  .need-box li{{display:flex;gap:.7rem;align-items:flex-start;color:var(--ink-soft)}}
  .need-box .mk{{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;margin-top:.12rem;padding:5px}}
  .need-box.yes .mk{{background:var(--dusk-light);color:var(--dusk-2)}}
  .need-box.no .mk{{background:#f3f0ec;color:var(--muted)}}
  .urgent{{margin-top:1.2rem;display:flex;gap:1rem;align-items:center;background:var(--urgent-wash);border:1px solid #f6d3cf;border-radius:18px;padding:1.1rem 1.3rem;color:var(--urgent-ink);font-weight:600}}
  .urgent .ic{{flex:none;width:42px;height:42px;border-radius:50%;background:var(--urgent);color:#fff;display:grid;place-items:center;padding:10px}}
  .urgent a{{color:var(--urgent-ink);text-decoration-thickness:2px;text-underline-offset:3px}}
  .need-cta{{margin-top:1.8rem}}

  /* ---------- help cards ---------- */
  .cards{{display:grid;grid-template-columns:repeat(4,1fr);gap:1.2rem;margin-top:2.5rem}}
  .card{{background:var(--white);border:1px solid var(--border);border-radius:20px;padding:1.6rem 1.4rem;transition:.28s var(--ease);box-shadow:var(--shadow-sm)}}
  .card:hover{{transform:translateY(-5px);box-shadow:var(--shadow);border-color:var(--pink)}}
  .card .ic{{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:var(--pink-light);color:var(--pink-text);margin-bottom:1rem;padding:11px}}
  .card h3{{font-size:1.15rem;margin-bottom:.5rem}}
  .card p{{font-size:.93rem;color:var(--ink-soft)}}

  /* ---------- donate ---------- */
  .donate{{background:var(--dusk);color:#fff;border-radius:26px;padding:clamp(1.8rem,4vw,2.8rem);display:grid;grid-template-columns:1.2fr 1fr;gap:2rem;align-items:center;position:relative;overflow:hidden}}
  .donate::before{{content:"";position:absolute;right:-90px;top:-90px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(224,164,88,.28),transparent 70%)}}
  .donate h3{{font-size:1.7rem;margin-bottom:.7rem;color:#fff;position:relative}}
  .donate p{{color:#d5dcea;position:relative}}
  .pay{{background:var(--white);color:var(--ink);border-radius:18px;padding:1.2rem 1.4rem;box-shadow:var(--shadow);position:relative}}
  .pay-iban{{padding:.4rem 0 .9rem;border-bottom:1px dashed var(--border)}}
  .pay .k{{font-size:.74rem;color:var(--muted);text-transform:uppercase;letter-spacing:.07em;font-weight:600}}
  .iban-row{{display:flex;align-items:center;justify-content:space-between;gap:.8rem;margin-top:.25rem}}
  .iban{{font-weight:700;font-size:clamp(1.15rem,2.2vw,1.35rem);font-variant-numeric:tabular-nums;letter-spacing:.01em}}
  .copy{{flex:none;border:1px solid var(--border);background:var(--cream);border-radius:999px;font:600 .8rem var(--sans);padding:.4rem .85rem;cursor:pointer;color:var(--ink)}}
  .copy:hover{{border-color:var(--pink)}}
  .copy.done{{background:var(--dusk);color:#fff;border-color:var(--dusk)}}
  .pay-row{{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;padding:.6rem 0;border-bottom:1px dashed var(--border)}}
  .pay-row:last-child{{border-bottom:0}}
  .pay-row .v{{font-weight:700;font-size:.98rem;font-variant-numeric:tabular-nums;text-align:right}}

  /* ---------- contact ---------- */
  .contact{{background:var(--ink);color:#fff;padding:clamp(3rem,7vw,5rem) 0}}
  .contact .eyebrow{{color:var(--pink)}}
  .contact h2{{color:#fff}}
  .contact .lead{{color:#c9c9d6}}
  .clinks{{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:1.8rem}}
  .clink{{display:inline-flex;align-items:center;gap:.55rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#fff;text-decoration:none;font-weight:600;font-size:.92rem;padding:.7rem 1.2rem;border-radius:999px;transition:.2s}}
  .clink svg{{width:18px;height:18px}}
  .clink:hover{{background:#fff;color:var(--ink)}}
  .foot-note{{max-width:var(--max);margin:2.5rem auto 0;padding:1.5rem 1.5rem 0;border-top:1px solid rgba(255,255,255,.12);color:#a3a3b8;font-size:.84rem;line-height:1.6}}

  /* ---------- i18n + reveal ---------- */
  [data-lang]{{display:none}}
  [data-lang].show{{display:revert}}
  .reveal{{opacity:0;transform:translateY(22px);transition:.7s var(--ease)}}
  .reveal.in{{opacity:1;transform:none}}

  /* ---------- responsive ---------- */
  @media(max-width:960px){{.cards{{grid-template-columns:1fr 1fr}}}}
  @media(max-width:880px){{
    .hero .wrap,.split,.donate,.need{{grid-template-columns:1fr}}
    .hero-card{{max-width:460px}}
    .hero-photo{{aspect-ratio:4/3}}
    .steps{{grid-template-columns:1fr;gap:1.6rem;max-width:520px}}
    .steps::before{{left:27px;right:auto;top:8px;bottom:60px;border-top:0;border-left:2px dashed var(--dusk-line)}}
    .step{{display:grid;grid-template-columns:56px 1fr;column-gap:1.1rem;text-align:left;padding:0}}
    .step .step-n{{grid-row:span 2;margin:0}}
  }}
  @media(max-width:560px){{
    .cards{{grid-template-columns:1fr}}
    .brand .tag.show{{display:none}}
    .bar-inner{{padding:.7rem 1rem}}
    .backbtn{{display:none}}
    .hero-card-body img{{height:54px}}
    .urgent{{align-items:flex-start}}
  }}
  @media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}.reveal{{transition:none;opacity:1;transform:none}}.btn,.card{{transition:none}}}}
</style>
<noscript>
  <style>
    .reveal{{opacity:1 !important;transform:none !important}}
    [data-lang]{{display:none !important}}
    [data-lang="fi"]{{display:revert !important}}
    .langs,.copy{{display:none !important}}
  </style>
</noscript>
<script type="application/ld+json">
{json.dumps({
  "@context": "https://schema.org", "@type": "WebPage", "name": FI['meta_title'],
  "description": FI['meta_description'], "url": URL, "inLanguage": ["fi", "sv", "en"],
  "isPartOf": {"@type": "WebSite", "@id": "https://elainklinikkasaari.fi/#website", "name": "Eläinklinikka Saari", "url": "https://elainklinikkasaari.fi/"},
  "publisher": {"@type": ["VeterinaryCare", "LocalBusiness"], "@id": "https://elainklinikkasaari.fi/#clinic", "name": "Eläinklinikka Saari", "url": "https://elainklinikkasaari.fi/"},
  "about": {"@type": "NGO", "name": "Vähävaraisten lemmikkiapu ry", "url": "https://lemmikkiapu.info/"}
}, ensure_ascii=False, indent=2)}
</script>
<script type="application/ld+json">
{json.dumps({
  "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Etusivu", "item": "https://elainklinikkasaari.fi/"},
    {"@type": "ListItem", "position": 2, "name": "Yhteistyö", "item": "https://elainklinikkasaari.fi/yhteistyo/"},
    {"@type": "ListItem", "position": 3, "name": "Vähävaraisten lemmikkiapu ry", "item": URL}]
}, ensure_ascii=False, indent=2)}
</script>
</head>
<body>

<!-- ====================== HEADER ====================== -->
<header class="bar">
  <div class="bar-inner">
    <a class="brand" href="https://elainklinikkasaari.fi/">
      <img src="assets/saari-logo.png" alt="Eläinklinikka Saari" width="806" height="300">
      {span_c("header_tag", "tag")}
    </a>
    <div class="bar-right"><a class="backbtn" href="/yhteistyo/">{span("back")}</a><div class="langs" role="group" aria-label="Language">
      <button type="button" data-set="fi" class="active">FI</button>
      <button type="button" data-set="sv">SV</button>
      <button type="button" data-set="en">EN</button>
    </div></div>
  </div>
</header>

<main>
<!-- ====================== HERO ====================== -->
<section class="hero">
  <div class="wrap">
    <div class="reveal in">
      <span class="eyebrow">{span("hero_eyebrow")}</span>
      <h1>{h1()}</h1>
      {tri("p", "hero_lead", "lead")}
      <div class="hero-cta">
        <a href="#need" class="btn btn-primary">{span("hero_btn_need")}</a>
        <a href="#support" class="btn btn-ghost">{span("hero_btn_give")}</a>
      </div>
    </div>

    <div class="hero-card reveal in">
      <figure class="hero-photo">
        <picture>
          <source srcset="assets/lemmikkiapu-dog.webp" type="image/webp">
          <img src="assets/lemmikkiapu-dog.jpg" alt="{e(FI['hero_photo_alt'])}" width="960" height="1200" fetchpriority="high" decoding="async">
        </picture>
        <figcaption>{ui("caption")}</figcaption>
      </figure>
      <div class="hero-card-body" role="img" aria-label="{e(UI['fi']['x_alt'])}">
        <img src="assets/saari-logo-square.png" alt="" width="220" height="220">
        <span class="x" aria-hidden="true">×</span>
        <span class="wordmark" aria-hidden="true">Vähävaraisten<br>lemmikkiapu ry<small>Rakkaus ei jää rahasta kiinni</small></span>
      </div>
    </div>
  </div>
</section>

<!-- ====================== WHO THEY ARE ====================== -->
<section class="sec sec-alt" id="about">
  <div class="wrap split">
    <div class="body-copy reveal">
      <span class="eyebrow">{span("about_eyebrow")}</span>
      <h2>Vähävaraisten lemmikkiapu ry</h2>
      {tri("p", "about_p1")}
      {tri("p", "about_p2")}
      <ul class="ticks">
        {li("about_tick1", "check")}
        {li("about_tick2", "check")}
        {li("about_tick3", "check")}
        {li("about_tick4", "check")}
      </ul>
    </div>
    <div class="reveal">
      <blockquote class="motto">
        <q lang="fi">Rakkaus ei jää rahasta kiinni.</q>
        <span class="by">Vähävaraisten lemmikkiapu ry</span>
      </blockquote>
    </div>
  </div>
</section>

<!-- ====================== OUR PARTNERSHIP ====================== -->
<section class="sec">
  <div class="wrap reveal">
    <div class="highlight">
      <span class="eyebrow">{span("partner_eyebrow")}</span>
      {tri("h2", "partner_h2")}
      {tri("p", "partner_p")}
      <span class="pill">{span("partner_pill")}</span>
    </div>
  </div>
</section>

<!-- ====================== HOW IT WORKS ====================== -->
<section class="sec sec-alt" id="how">
  <div class="wrap">
    <div class="reveal" style="text-align:center;max-width:60ch;margin:0 auto">
      <span class="eyebrow">{span("steps_eyebrow")}</span>
      {tri("h2", "steps_h2")}
    </div>
    <ol class="steps">
{step(1)}
{step(2)}
{step(3)}
{step(4)}
    </ol>
  </div>
</section>

<!-- ====================== NEED HELP ====================== -->
<section class="sec" id="need">
  <div class="wrap">
    <div class="reveal" style="max-width:62ch">
      <span class="eyebrow">{span("need_eyebrow")}</span>
      {tri("h2", "need_h2")}
      {tri("p", "need_lead", "lead")}
    </div>
    <div class="need">
      <div class="need-box yes reveal">
        {tri("h3", "need_yes_h")}
        <ul>
          {li("need_yes1", "check")}
          {li("need_yes2", "check")}
          {li("need_yes3", "check")}
        </ul>
      </div>
      <div class="need-box no reveal">
        {tri("h3", "need_no_h")}
        <ul>
          {li("need_no1", "cross")}
          {li("need_no2", "cross")}
          {li("need_no3", "cross")}
        </ul>
      </div>
    </div>
    <p class="urgent reveal"><span class="ic">{ICON['phone']}</span><span>{span("need_urgent").replace("(06) 321 7300", '<a href="tel:+35863217300">(06) 321 7300</a>')}</span></p>
    <div class="need-cta reveal">
      <a class="btn btn-primary" href="{APPLY}" target="_blank" rel="noopener">{span("need_btn")}{ICON['arrow']}</a>
    </div>
  </div>
</section>

<!-- ====================== HOW YOU CAN HELP ====================== -->
<section class="sec sec-alt" id="support">
  <div class="wrap">
    <div class="reveal" style="text-align:center;max-width:60ch;margin:0 auto">
      <span class="eyebrow">{span("help_eyebrow")}</span>
      {tri("h2", "help_h2")}
      {tri("p", "help_lead", "lead", ' style="margin:0 auto"')}
    </div>
    <div class="cards">
{card(1, "heart")}
{card(2, "member")}
{card(3, "hands")}
{card(4, "building")}
    </div>
  </div>
</section>

<!-- ====================== DONATION DETAILS ====================== -->
<section class="sec" id="donate">
  <div class="wrap reveal">
    <div class="donate">
      <div>
        {tri("h3", "donate_h3")}
        {tri("p", "donate_p")}
      </div>
      <div class="pay">
        <div class="pay-iban">
          <span class="k">{ui("iban")}</span>
          <div class="iban-row"><span class="iban" id="iban">{IBAN}</span><button type="button" class="copy" data-copy="{IBAN.replace(' ', '')}"><span class="lbl">{ui("copy")}</span><span class="ok" hidden>{ui("copied")}</span></button></div>
        </div>
        <div class="pay-row"><span class="k">{span("donate_k_period")}</span><span class="v">1.12.2026–28.2.2027</span></div>
        <div class="pay-row"><span class="k">{span("donate_k_number")}</span><span class="v">RA/2026/1650</span></div>
        <div class="pay-row"><span class="k">{span("donate_k_recipient")}</span><span class="v">Vähävaraisten lemmikkiapu ry</span></div>
      </div>
    </div>
  </div>
</section>
</main>

<!-- ====================== CONTACT ====================== -->
<footer class="contact" id="contact">
  <div class="wrap reveal">
    <span class="eyebrow">{span("contact_eyebrow")}</span>
    {tri("h2", "contact_h2")}
    {tri("p", "contact_lead", "lead")}
    <div class="clinks">
      <a class="clink" href="https://lemmikkiapu.info/" target="_blank" rel="noopener">{ICON['globe']}lemmikkiapu.info</a>
      <a class="clink" href="https://www.facebook.com/lemmikkiapu.ry/" target="_blank" rel="noopener">{ICON['fb']}Facebook</a>
      <a class="clink" href="https://www.instagram.com/lemmikkiapu.ry/" target="_blank" rel="noopener">{ICON['ig']}@lemmikkiapu.ry</a>
      <a class="clink" href="mailto:info@lemmikkiapu.info">{ICON['mail']}info@lemmikkiapu.info</a>
    </div>
  </div>
  <div class="foot-note">{span("foot_note")}</div>
</footer>

<script>
  // ---- language switch (shares preferredLanguage with the rest of the site) ----
  const buttons = document.querySelectorAll('.langs button');
  const ALT = {json.dumps({lg: T[lg]['hero_photo_alt'] for lg in LANGS}, ensure_ascii=False)};
  const TITLE = {json.dumps({lg: T[lg]['meta_title'] for lg in LANGS}, ensure_ascii=False)};
  function setLang(lang){{
    document.documentElement.lang = lang;
    try{{localStorage.setItem('preferredLanguage',lang)}}catch(e){{}}
    document.querySelectorAll('[data-lang]').forEach(el=>el.classList.toggle('show', el.getAttribute('data-lang')===lang));
    buttons.forEach(b=>b.classList.toggle('active', b.dataset.set===lang));
    const img=document.querySelector('.hero-photo img'); if(img) img.alt=ALT[lang];
    document.title=TITLE[lang];
  }}
  buttons.forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.set)));
  var _sv=(function(){{try{{return localStorage.getItem('preferredLanguage')}}catch(e){{return null}}}})();
  setLang((_sv==='sv'||_sv==='en'||_sv==='fi')?_sv:'fi');

  // ---- copy the account number ----
  document.querySelectorAll('.copy').forEach(btn=>btn.addEventListener('click',()=>{{
    const done=()=>{{btn.classList.add('done');btn.querySelector('.lbl').hidden=true;btn.querySelector('.ok').hidden=false;
      setTimeout(()=>{{btn.classList.remove('done');btn.querySelector('.lbl').hidden=false;btn.querySelector('.ok').hidden=true}},2200)}};
    if(navigator.clipboard) navigator.clipboard.writeText(btn.dataset.copy).then(done,()=>{{}});
  }}));

  // ---- scroll reveal ----
  if('IntersectionObserver' in window){{
    const io=new IntersectionObserver(es=>es.forEach(x=>{{if(x.isIntersecting){{x.target.classList.add('in');io.unobserve(x.target)}}}}),{{threshold:.12}});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  }} else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
</script>
</body>
</html>
'''

out = os.path.join(ROOT, 'lemmikkiapu', 'index.html')
open(out, 'w', encoding='utf-8').write(page)
print('wrote', out, len(page), 'bytes', '(DRAFT: EN in missing languages)' if draft else '')

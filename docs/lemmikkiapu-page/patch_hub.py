#!/usr/bin/env python3
"""Add the Lemmikkiapu card + "four ways" wording to /yhteistyo/index.html (run once, after fi/sv/en.json exist)."""
import html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
P = os.path.join(ROOT, 'yhteistyo', 'index.html')
T = {lg: json.load(open(os.path.join(HERE, f'{lg}.json'), encoding='utf-8')) for lg in ('fi', 'sv', 'en')}
e = html.escape
s = open(P, encoding='utf-8').read()
if '/lemmikkiapu/' in s:
    sys.exit('hub already has the lemmikkiapu card')

OLD_META = 'Eläinklinikka Saari tekee yhteistyötä Vaasan Kissatalon, VESYn ja villieläinhoitolan kanssa, jotta kodittomat ja loukkaantuneet eläimet saavat hoidon.'

def rep(a, b, count=1):
    global s
    n = s.count(a)
    if n != count:
        sys.exit(f'expected {count}x, found {n}x: {a[:90]}')
    s = s.replace(a, b)

# meta description, og, twitter, JSON-LD (4 occurrences)
rep(OLD_META, T['fi']['hub_meta'].replace('"', '&quot;'), 4)

# intro lead (3 languages)
leads = {
 'fi': 'Eläinklinikka Saari ei hoida vain lemmikkejä. Teemme yhteistyötä paikallisten eläinsuojelutoimijoiden kanssa – villieläinhoitolan, Vaasan Kissatalon ja Vaasanseudun eläinsuojeluyhdistyksen – jotta myös kodittomat ja loukkaantuneet eläimet saavat tarvitsemansa hoidon.',
 'sv': 'Eläinklinikka Saari vårdar inte bara sällskapsdjur. Vi samarbetar med lokala djurskyddsaktörer – en viltvårdsstation, Katthuset i Vasa och Vasanejdens djurskyddsförening – så att även hemlösa och skadade djur får den vård de behöver.',
 'en': "Eläinklinikka Saari doesn't only care for pets. We work with local animal-welfare organisations – a wildlife rehabilitation centre, Vaasa Cat House and the Vaasa Region Animal Protection Association – so that homeless and injured animals also get the care they need.",
}
for lg, old in leads.items():
    rep(e(old, quote=False) if lg == 'en' else old, e(T[lg]['hub_lead'], quote=False))

# "Three ways" headings
rep('<h2 class="show" data-lang="fi">Kolme tapaa auttaa eläimiä</h2>', f'<h2 class="show" data-lang="fi">{e(T["fi"]["hub_h2"])}</h2>')
rep('<h2 data-lang="sv">Tre sätt att hjälpa djur</h2>', f'<h2 data-lang="sv">{e(T["sv"]["hub_h2"])}</h2>')
rep('<h2 data-lang="en">Three ways we help animals</h2>', f'<h2 data-lang="en">{e(T["en"]["hub_h2"])}</h2>')
rep('<!-- ====================== THE THREE PARTNERS ====================== -->', '<!-- ====================== THE FOUR PARTNERS ====================== -->')

# the new card, after the VESY card
card = f'''
      <!-- Lemmikkiapu -->
      <a class="pcard reveal" href="/lemmikkiapu/">
        <div class="pcard-img"><img src="assets/lemmikkiapu-dog.jpg" alt="{e(T['fi']['hero_photo_alt'])}" loading="lazy" decoding="async" width="780" height="520"></div>
        <div class="pcard-body">
          <span class="kicker">{e(T['fi']['hub_kicker'])}</span>
          <h3 class="show" data-lang="fi">{e(T['fi']['hub_card_h3'])}</h3>
          <h3 data-lang="sv">{e(T['sv']['hub_card_h3'])}</h3>
          <h3 data-lang="en">{e(T['en']['hub_card_h3'])}</h3>
          <p class="show" data-lang="fi">{e(T['fi']['hub_card_p'])}</p>
          <p data-lang="sv">{e(T['sv']['hub_card_p'])}</p>
          <p data-lang="en">{e(T['en']['hub_card_p'])}</p>
          <span class="more">
            <span class="show" data-lang="fi">Lue lisää →</span>
            <span data-lang="sv">Läs mer →</span>
            <span data-lang="en">Read more →</span>
          </span>
        </div>
      </a>
    </div>
  </div>
</section>

<!-- ====================== CLOSING HIGHLIGHT'''
rep('''
    </div>
  </div>
</section>

<!-- ====================== CLOSING HIGHLIGHT''', card)

# grid: four cards in one row on wide screens, two on tablets
rep('.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:1.4rem;margin-top:2.5rem}',
    '.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:1.2rem;margin-top:2.5rem}\n  @media(max-width:1100px){.cards{grid-template-columns:repeat(2,1fr)}}')

# footer note: name all four partners
rep('villieläinhoitolan, Vaasan Kissatalon ja Vaasanseudun eläinsuojeluyhdistyksen kanssa.</span>',
    'villieläinhoitolan, Vaasan Kissatalon, Vaasanseudun eläinsuojeluyhdistyksen ja Vähävaraisten lemmikkiapu ry:n kanssa.</span>')
rep('med viltvårdsstationen, Katthuset i Vasa och Vasanejdens djurskyddsförening.</span>',
    'med viltvårdsstationen, Katthuset i Vasa, Vasanejdens djurskyddsförening och Vähävaraisten lemmikkiapu ry.</span>')
rep('with the wildlife rehabilitation centre, Vaasa Cat House and the Vaasa Region Animal Protection Association.</span>',
    'with the wildlife rehabilitation centre, Vaasa Cat House, the Vaasa Region Animal Protection Association and Vähävaraisten lemmikkiapu ry.</span>')

open(P, 'w', encoding='utf-8').write(s)
print('hub patched')

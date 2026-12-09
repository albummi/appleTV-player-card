import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
from playwright.sync_api import sync_playwright

CFG = {
  "entity": "media_player.appletv",
  "volume_entity": "media_player.arc",
  "ticker": True,
  "shortcuts": [
    {"name":"Apple TV","icon":"mdi:television-play","source":"Apple TV"},
    {"name":"Netflix","icon":"mdi:movie-open","source":"Netflix"},
    {"name":"Prime Video","icon":"mdi:amazon","source":"Prime Video"},
    {"name":"Musik","icon":"mdi:music","source":"Music"},
    {"name":"SWR3","icon":"mdi:radio","media_content_type":"music","media_content_id":"http://streams.swr3.de/swr3/mp3-128"},
    {"name":"Antenne Sachsen","icon":"mdi:radio","media_content_type":"music","media_content_id":"http://example/stream"},
  ],
}
ART = "ART"
def S(state, **attrs):
    return {"state": state, "attributes": attrs}
ARC = S("on", volume_level=0.35, friendly_name="Arc")
results = []
def check(name, ok, extra=""):
    results.append((name, ok)); print(("PASS " if ok else "FAIL ") + name, extra)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width":480,"height":480})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.goto("file://" + os.path.join(HERE, "harness.html"))

    pg.evaluate("""(cfg)=>{
      var c=document.createElement('canvas');c.width=300;c.height=300;var x=c.getContext('2d');
      var g=x.createLinearGradient(0,0,300,300);g.addColorStop(0,'#ff5f6d');g.addColorStop(1,'#3a1c71');
      x.fillStyle=g;x.fillRect(0,0,300,300);
      x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.arc(150,150,90,0,7);x.fill();
      window.ART=c.toDataURL();
      var card=document.createElement('appletv-player-card');
      document.getElementById('wrap').appendChild(card);
      window.card=card; card.setConfig(cfg);
    }""", CFG)

    def setstate(st):
        pg.evaluate("(s)=>{ s=JSON.parse(s); if(s.atv.attributes.entity_picture==='ART') s.atv.attributes.entity_picture=window.ART; window.card.hass=window.mkHass({'media_player.appletv':s.atv,'media_player.arc':s.arc}); }",
                    json.dumps({"atv": st, "arc": ARC}))

    # 1) playing, langer Titel -> Ticker
    setstate(S("playing", friendly_name="Apple TV", media_title="Die unglaubliche und völlig überlange Geschichte vom Ende der Welt – Director's Cut",
               media_artist="Ein sehr langer Künstlername feat. Noch ein Künstler", app_name="Netflix", entity_picture="ART"))
    pg.wait_for_timeout(400)
    tick = pg.evaluate("[...window.card.shadowRoot.querySelectorAll('.mi.tick')].length")
    check("playing + langer Text -> Ticker aktiv", tick >= 1, f"({tick} Elemente)")
    anim = pg.evaluate("getComputedStyle(window.card.shadowRoot.querySelector('#title .mi')).animationName")
    check("Ticker animiert nur transform (keyframes tick)", anim == "tick")
    art_vis = pg.evaluate("!window.card.shadowRoot.getElementById('art').hidden")
    check("playing -> Artwork sichtbar", art_vis)
    pg.screenshot(path=os.path.join(OUT, "shot-playing-long.png"))

    # 2) playing, kurzer Titel -> kein Ticker
    setstate(S("playing", friendly_name="Apple TV", media_title="Tatort", media_artist="ARD", app_name="Mediathek", entity_picture="ART"))
    pg.wait_for_timeout(300)
    tick = pg.evaluate("[...window.card.shadowRoot.querySelectorAll('.mi.tick')].length")
    check("playing + kurzer Text -> kein Ticker", tick == 0)
    pg.screenshot(path=os.path.join(OUT, "shot-playing-short.png"))

    # 3) paused, langer Text -> kein Ticker, Artwork noch da
    setstate(S("paused", friendly_name="Apple TV", media_title="Die unglaubliche und völlig überlange Geschichte vom Ende der Welt – Director's Cut",
               media_artist="X", app_name="Netflix", entity_picture="ART"))
    pg.wait_for_timeout(300)
    tick = pg.evaluate("[...window.card.shadowRoot.querySelectorAll('.mi.tick')].length")
    check("paused -> kein Ticker", tick == 0)
    check("paused -> Artwork sichtbar", pg.evaluate("!window.card.shadowRoot.getElementById('art').hidden"))
    pg.screenshot(path=os.path.join(OUT, "shot-paused.png"))

    # 4) idle mit entity_picture -> kein Artwork, Shortcuts da
    setstate(S("idle", friendly_name="Apple TV", entity_picture="ART"))
    pg.wait_for_timeout(200)
    check("idle -> Artwork leer", pg.evaluate("window.card.shadowRoot.getElementById('art').hidden"))
    check("idle -> Shortcuts sichtbar", pg.evaluate("!window.card.shadowRoot.getElementById('grid').hidden"))

    # 5) off -> Shortcuts, Play/Pause weg
    setstate(S("off", friendly_name="Apple TV"))
    pg.wait_for_timeout(200)
    check("off -> Shortcuts sichtbar", pg.evaluate("!window.card.shadowRoot.getElementById('grid').hidden"))
    check("off -> Play/Pause ausgeblendet", pg.evaluate("getComputedStyle(window.card.shadowRoot.getElementById('pp')).display")=="none")
    tiles = pg.evaluate("window.card.shadowRoot.querySelectorAll('.tile').length")
    check("6 Kacheln gerendert", tiles == 6)
    pg.screenshot(path=os.path.join(OUT, "shot-shortcuts.png"))

    # 6) Klick auf Netflix im Zustand off -> turn_on, dann select_source
    pg.evaluate("window.calls.length=0")
    pg.evaluate("window.card.shadowRoot.querySelectorAll('.tile')[1].click()")
    pg.wait_for_timeout(300)
    c1 = pg.evaluate("window.calls.map(c=>c[1])")
    check("Klick bei off -> zuerst turn_on", c1 == ["turn_on"], str(c1))
    setstate(S("idle", friendly_name="Apple TV"))   # Apple TV wacht auf
    pg.wait_for_timeout(2600)
    calls = pg.evaluate("window.calls")
    ok = len(calls)==2 and calls[1][1]=="select_source" and calls[1][2]["source"]=="Netflix" and calls[1][2]["entity_id"]=="media_player.appletv"
    check("danach select_source Netflix", ok, json.dumps(calls))

    # 7) Klick im Zustand idle -> sofort Radio play_media
    pg.evaluate("window.calls.length=0")
    pg.evaluate("window.card.shadowRoot.querySelectorAll('.tile')[4].click()")
    pg.wait_for_timeout(200)
    calls = pg.evaluate("window.calls")
    ok = len(calls)==1 and calls[0][1]=="play_media" and calls[0][2]["media_content_type"]=="music" and "swr3" in calls[0][2]["media_content_id"]
    check("Radio bei idle -> direkt play_media", ok, json.dumps(calls))

    # 8) Lautstärke
    setstate(S("playing", friendly_name="Apple TV", media_title="Tatort", entity_picture="ART"))
    pg.wait_for_timeout(200)
    check("Slider zeigt 35 %", pg.evaluate("window.card.shadowRoot.getElementById('slider').value")=="35")
    pg.evaluate("window.calls.length=0")
    pg.evaluate("""(()=>{var s=window.card.shadowRoot.getElementById('slider');s.value=50;s.dispatchEvent(new Event('input'));s.dispatchEvent(new Event('change'));})()""")
    calls = pg.evaluate("window.calls")
    check("Slider -> volume_set auf arc (0.5)", len(calls)==1 and calls[0][1]=="volume_set" and calls[0][2]["entity_id"]=="media_player.arc" and calls[0][2]["volume_level"]==0.5, json.dumps(calls))

    # 9) Play/Pause + Power
    pg.evaluate("window.calls.length=0")
    pg.evaluate("window.card.shadowRoot.getElementById('pp').click()")
    pg.evaluate("window.card.shadowRoot.getElementById('power').click()")
    names = pg.evaluate("window.calls.map(c=>c[1]+'@'+c[2].entity_id)")
    check("Play/Pause + Power -> appletv", names == ["media_play_pause@media_player.appletv","turn_off@media_player.appletv"], str(names))

    # 10) Editor instanziierbar
    ok = pg.evaluate("""(()=>{var e=document.createElement('appletv-player-card-editor');
      e.setConfig({entity:'media_player.appletv'}); document.body.appendChild(e);
      return !!e.querySelector('ha-form') && Array.isArray(e.querySelector('ha-form').schema)})()""")
    check("Editor erzeugt ha-form mit Schema", ok)

    check("keine JS-Fehler", not errs, str(errs))
    b.close()

print("\n%d/%d bestanden" % (sum(1 for _,o in results if o), len(results)))

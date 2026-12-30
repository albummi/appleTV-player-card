"""Mock browser tests, performance and real-card screenshots; no live HA."""
import argparse, contextlib, functools, http.server, json, statistics, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
@contextlib.contextmanager
def serve():
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try: yield f"http://127.0.0.1:{server.server_port}/tools/harness.html"
    finally: server.shutdown();server.server_close()
def setup(browser,url,width=900):
    page=browser.new_page(viewport={"width":width,"height":700},has_touch=width<500)
    errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(url);page.wait_for_function("window.ready")
    return page,errors
def tests(browser,url):
    for width in (900,390,480):
        page,errors=setup(browser,url,width)
        c=page.locator("appletv-player-card")
        assert c.locator("#title").inner_text()=="Example movie"
        assert c.locator("#remaining").inner_text()=="−1:30"
        c.locator("#pp").click()
        assert page.evaluate("calls.at(-1)")["service"]=="media_play_pause"
        c.locator("#vp").click()
        assert page.evaluate("calls.at(-1)")["data"]["volume_level"]==.43
        c.locator("#mute").click()
        assert page.evaluate("calls.at(-1)")["data"]["is_volume_muted"] is True
        page.evaluate("setState('paused',{media_duration:120,media_position:60})")
        assert c.locator("#remaining").inner_text()=="−1:00"
        page.evaluate("setState('idle',{})")
        assert c.locator(".tile").count()==4
        c.locator(".tile").nth(3).click()
        assert page.evaluate("calls.at(-1)")["data"]["entity_id"]=="script.demo"
        page.evaluate("setState('playing',{app_name:'Netflix'})")
        assert c.locator("#logo").is_visible()
        page.evaluate("setState('unavailable',{})")
        assert c.locator("#power").is_disabled()
        page.evaluate("card.setConfig({entity:'media_player.tv'});setState('playing',{})")
        assert not c.locator("#vol").is_visible()
        assert page.evaluate("(()=>{try{card.setConfig({});return false}catch(e){return true}})()")
        assert not errors,errors
        page.close()
def bench(browser,url):
    results=[]
    for width in (900,390):
        page,errors=setup(browser,url,width)
        for count in (1,10,30):
            data=page.evaluate("""count=>{card.remove();const cards=[];let start=performance.now();for(let i=0;i<count;i++){const c=document.createElement('appletv-player-card');c.setConfig(config);c.hass=hass;document.body.append(c);cards.push(c)}document.body.offsetHeight;const build=performance.now()-start;const samples={unchanged:[],relevant:[],forced:[]};for(let j=0;j<110;j++){for(const mode of Object.keys(samples)){const t=performance.now();if(mode==='relevant')hass={...hass,states:{...hass.states,'media_player.tv':{state:'playing',attributes:{media_title:'Movie '+j,media_duration:120,media_position:j}}}};for(const c of cards){if(mode==='forced')c._update(true);else c.hass=hass}document.body.offsetHeight;if(j>=10)samples[mode].push(performance.now()-t)}}cards.forEach(c=>c.remove());return {build,samples}}""",count)
            results.append({"width":width,"cards":count,"build_ms":data["build"],"updates":{k:{"median_ms":statistics.median(v),"p95_ms":sorted(v)[94]} for k,v in data["samples"].items()}})
        assert not errors,errors
        page.close()
    out=ROOT/"artifacts";out.mkdir(exist_ok=True);(out/"benchmark.json").write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
def screenshots(browser,url):
    out=ROOT/"artifacts/screenshots";out.mkdir(parents=True,exist_ok=True)
    for width in (900,390):
        page,errors=setup(browser,url,width)
        for theme in ("dark","light"):
            page.evaluate("(t)=>document.body.className=t",theme)
            for state in ("playing","paused","idle","unavailable"):
                page.evaluate("(s)=>setState(s,{media_title:'Example movie',app_name:s==='idle'?'':'Netflix',media_duration:120,media_position:30})",state)
                page.locator("appletv-player-card").screenshot(path=str(out/f"{width}-{theme}-{state}.png"),animations="disabled")
        page.evaluate("const e=card.constructor.getConfigElement();e.setConfig(config);e.hass=hass;document.body.append(e);card.remove()")
        page.locator("appletv-player-card-editor").screenshot(path=str(out/f"{width}-mock-editor.png"))
        assert not errors,errors
        page.close()
def main():
    parser=argparse.ArgumentParser();parser.add_argument("mode",choices=["test","bench","screenshots"]);args=parser.parse_args()
    with serve() as url,sync_playwright() as p:
        for engine in ([p.chromium,p.webkit] if args.mode=="test" else [p.chromium]):
            browser=engine.launch()
            try: {"test":tests,"bench":bench,"screenshots":screenshots}[args.mode](browser,url)
            finally: browser.close()
if __name__=="__main__":main()

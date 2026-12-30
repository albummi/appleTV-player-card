"""Compare immutable v1.8.1 baseline and candidate on the same Chromium runner."""
import json, statistics, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from qa import ROOT, serve, setup
BASE="0a37858fa854b8378c38ee126c1565ad4651aa19"
JS="""async ({count,frames})=>{card.remove();const cards=[];let t=performance.now();for(let i=0;i<count;i++){const c=document.createElement('appletv-player-card');c.setConfig(config);c.hass=hass;document.body.append(c);cards.push(c)}document.body.offsetHeight;const build=performance.now()-t;const samples={unchanged:[],relevant:[],clock:[],frame:[]};for(let j=0;j<110;j++){for(const mode of ['unchanged','relevant','clock']){const t=performance.now();if(mode==='relevant')hass={...hass,states:{...hass.states,'media_player.tv':{state:'playing',attributes:{media_title:'Movie '+j,media_duration:120,media_position:j,media_position_updated_at:new Date().toISOString()}}}};for(const c of cards){if(mode==='clock'){if(c._updateRemaining)c._updateRemaining(hass.states[config.entity].attributes,'playing',true);else c._update(true)}else c.hass=hass}document.body.offsetHeight;if(j>=10)samples[mode].push(performance.now()-t)}}let last=await new Promise(requestAnimationFrame);for(let j=0;j<frames;j++){hass={...hass,states:{...hass.states,'media_player.tv':{state:'playing',attributes:{media_title:'Frame '+j,media_duration:120,media_position:j}}}};cards.forEach(c=>c.hass=hass);let now=await new Promise(requestAnimationFrame);samples.frame.push(now-last);last=now;}cards.forEach(c=>c.remove());return {build,samples}}"""
def summary(values):
    return {"median_ms":statistics.median(values),"p95_ms":sorted(values)[max(0,int(len(values)*.95)-1)]}
def main():
    out=ROOT/"artifacts";out.mkdir(exist_ok=True)
    baseline=subprocess.check_output(["git","show",BASE+":appletv-player-card.js"],cwd=ROOT)
    rows=[]
    with serve() as url,sync_playwright() as p:
        browser=p.chromium.launch()
        for width in (900,390):
            for rate in (1,4):
                for count in (1,10,30):
                    for repeat in range(3):
                        for version in (("baseline","candidate") if repeat%2==0 else ("candidate","baseline")):
                            page=browser.new_page(viewport={"width":width,"height":700})
                            errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
                            if version=="baseline": page.route("**/appletv-player-card.js",lambda route:route.fulfill(body=baseline,content_type="application/javascript"))
                            cdp=page.context.new_cdp_session(page);cdp.send("Emulation.setCPUThrottlingRate",{"rate":rate})
                            page.goto(url);page.wait_for_function("window.ready")
                            data=page.evaluate(JS,{"count":count,"frames":60})
                            assert not errors,errors
                            rows.append({"version":version,"width":width,"cpu_rate":rate,"cards":count,"repeat":repeat,"build_ms":data["build"],"samples":{k:summary(v) for k,v in data["samples"].items()},"frames_over_33ms":sum(v>33.33 for v in data["samples"]["frame"])})
                            page.close()
        browser.close()
    (out/"comparison.json").write_text(json.dumps({"baseline":BASE,"rows":rows},indent=2))
    print("Completed",len(rows),"paired benchmark observations; mock Chromium, not physical hardware")
if __name__=="__main__":main()

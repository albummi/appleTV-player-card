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
        c=page.locator("body > appletv-player-card")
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
        # Intrinsic Lovelace card layout: no harness-provided fixed height.
        page.evaluate("""() => {card.style.setProperty('height','auto','important');card.setConfig({...config,auto_apps:true,show_remote:true,show_progress:true,auto_accent:true,volume_entities:[],shortcut_columns:2});setState('off',{source_list:null});}""")
        assert c.bounding_box()["height"]>=250
        assert c.locator("#power").is_visible()
        assert c.locator(".tile").first.is_visible()
        page.evaluate("card.style.removeProperty('height')")
        # Power service contract, independent of idle shortcut display.
        page.evaluate("card.setConfig(config)")
        for state,service in (("idle","turn_off"),("playing","turn_off"),("paused","turn_off"),("off","turn_on"),("standby","turn_on")):
            page.evaluate("(s)=>{setState(s,{});calls.length=0}",state)
            c.locator("#power").click()
            page.wait_for_function("calls.length>0")
            assert page.evaluate("calls.map(x=>[x.domain,x.service])")==[["media_player",service]]
        for state in ("unknown","unavailable"):
            page.evaluate("(s)=>{setState(s,{});calls.length=0}",state)
            assert c.locator("#power").is_disabled()
            assert page.evaluate("calls.length")==0
        # Old auto_apps config must not add any unselected sources.
        page.evaluate("""() => {card.setConfig({...config,auto_apps:true,app_launch_10:'apple-music'});setState('idle',{source_list:['TV','Musik','YouTube',...Array.from({length:25},(_,i)=>'App '+i)]});calls.length=0;}""")
        assert c.locator(".tile").count()==5
        c.locator(".tile").nth(1).click()
        page.wait_for_function("calls.length>0 && !card._busy")
        assert page.evaluate("calls.at(-1).data.source")=="TV"
        c.locator(".tile").nth(4).click()
        page.wait_for_function("calls.length>1 && !card._busy")
        assert page.evaluate("calls.at(-1).data.source")=="Musik"
        page.evaluate("setState('idle',{source_list:['YouTube']});calls.length=0")
        c.locator(".tile").nth(4).click()
        page.wait_for_function("calls.length>0 && !card._busy")
        assert page.evaluate("calls.at(-1).service")=="play_media"
        assert page.evaluate("calls.at(-1).data.media_content_id")=="com.apple.TVMusic"
        c.locator(".tile").nth(1).click()
        page.wait_for_function("calls.length>1 && !card._busy")
        assert page.evaluate("calls.at(-1).data.media_content_id")=="com.apple.TVWatchList"
        # Fallback independent of configured slots, including failed cover.
        page.evaluate("card.setConfig({entity:'media_player.tv'});setState('playing',{app_id:'com.netflix.Netflix'})")
        assert c.locator("#logo").get_attribute("icon")=="mdi:movie-open"
        page.evaluate("setState('playing',{app_id:'com.apple.TV'})")
        assert c.locator("#logo").get_attribute("icon")=="mdi:television-play"
        page.evaluate("setState('playing',{app_name:'Unknown application',entity_picture:'/missing-cover.png'})")
        c.locator("#logo").wait_for(state="visible")
        assert c.locator("#logo").get_attribute("icon")=="mdi:play-circle-outline"
        assert not c.locator("#art").is_visible()
        for lang,label in (("de","Ein/Aus"),("en","Power"),("it","Accensione"),("es","Encendido"),("fr","Power")):
            page.evaluate("(l)=>{hass={...hass,language:l};card.hass=hass}",lang)
            assert c.locator("#power").get_attribute("aria-label")==label
        # A rejected custom action must release busy and signal a failure.
        page.evaluate("""() => {card.setConfig(config);setState('idle',{});window.notifications=[];card.addEventListener('hass-notification',e=>notifications.push(e.detail.message));hass={...hass,callService:()=>Promise.reject(Error('mock failure'))};card.hass=hass}""")
        c.locator(".tile").nth(3).click()
        page.wait_for_function("notifications.length===1 && !card._busy")
        # Editor keeps its form, focus and scroll across ordinary input and HA updates.
        page.evaluate("""() => {const e=card.constructor.getConfigElement();e.setConfig(config);e.hass=hass;window.editor=e;const panel=document.createElement('div');panel.id='scroll-panel';panel.style.cssText='height:140px;overflow:auto';panel.append(e);document.body.append(panel);window.originalForm=e.querySelector('ha-form');}""")
        inp=page.locator("ha-form input").first
        inp.focus()
        page.evaluate("""() => {const p=document.querySelector('#scroll-panel');p.style.setProperty('display','block');p.style.setProperty('height','140px');editor.style.minHeight='600px';p.scrollTop=70;window.scrollBefore=p.scrollTop;originalForm.dispatchEvent(new CustomEvent('value-changed',{detail:{value:{ticker:false}},bubbles:true}));editor.hass={...hass};}""")
        assert page.evaluate("editor.querySelector('ha-form')===originalForm")
        assert inp.evaluate("(el)=>document.activeElement===el")
        assert page.evaluate("scrollBefore>0 && document.querySelector('#scroll-panel').scrollTop===scrollBefore")
        page.evaluate("""() => {hass={...hass,callService:(domain,service,data)=>{calls.push({domain,service,data});return Promise.resolve()}};card.hass=hass;card.setConfig({...config,show_progress:true,show_skip:true,show_remote:true,volume_limit:50,auto_apps:true});setState('paused',{media_duration:120,media_position:30,source_list:['Netflix','YouTube']});calls.length=0;}""")
        assert c.locator("#seek").is_visible()
        c.locator("#forward").click()
        assert page.evaluate("calls.at(-1).data.seek_position")==60
        c.locator("#remoteButton").click()
        assert c.locator(".remote-panel").is_visible()
        c.locator(".remote-panel [data-command=up]").click()
        assert page.evaluate("calls.at(-1).service")=="send_command"
        assert page.evaluate("calls.at(-1).data.command")==["up"]
        assert c.locator(".remote-panel [data-command=home]").count()==1
        assert c.locator(".remote-panel [data-command=top_menu]").count()==0
        c.locator(".remote-panel [data-command=menu]").click()
        assert page.evaluate("calls.at(-1).data.command")==["menu"]
        c.locator(".remote-panel [data-command=home]").click()
        assert page.evaluate("calls.at(-1).data.command")==["home"]
        assert c.locator(".remote-panel [data-command=power]").count()==0
        assert c.locator(".remote-panel [data-command=play_pause]").count()==0
        assert c.locator(".remote-panel [data-command=volume_up]").count()==0
        page.evaluate("""() => {hass={...hass,entities:{'media_player.tv':{},'binary_sensor.tv_keyboard_focused':{}},callWS:async msg=>{window.registryCalls=(window.registryCalls||0)+1;if(msg.type!=='config/entity_registry/get_entries')throw Error('wrong command');return {'media_player.tv':{entity_id:'media_player.tv',config_entry_id:'mock-entry'},'binary_sensor.tv_keyboard_focused':{entity_id:'binary_sensor.tv_keyboard_focused',config_entry_id:'mock-entry'}}},services:{apple_tv:{set_keyboard_text:{},append_keyboard_text:{},clear_keyboard_text:{}}},states:{...hass.states,'binary_sensor.tv_keyboard_focused':{state:'on',attributes:{}}}};card.hass=hass}""")
        page.wait_for_function("card._keyboardEntry()===\'mock-entry\'")
        assert page.locator(".appletv-keyboard-dialog input").is_visible()
        assert page.evaluate("registryCalls")>=1
        page.locator(".appletv-keyboard-dialog input").fill("Test search")
        page.wait_for_function("calls.some(c=>c.domain===\'apple_tv\'&&c.service===\'set_keyboard_text\'&&c.data.text===\'Test search\')")
        assert page.locator(".appletv-keyboard-dialog").get_attribute("data-presentation")=="floating"
        assert page.evaluate("calls.at(-1).data")=={"config_entry_id":"mock-entry","text":"Test search"}
        page.evaluate("hass={...hass,states:{...hass.states,'binary_sensor.tv_keyboard_focused':{state:'off',attributes:{}}}};card.hass=hass")
        assert not page.locator(".appletv-keyboard-dialog input").is_visible()
        c.locator(".remote-panel [data-command=close]").click()
        page.evaluate("hass={...hass,states:{...hass.states,\'binary_sensor.tv_keyboard_focused\':{state:\'on\',attributes:{}}}};card.hass=hass")
        page.locator(".appletv-keyboard-dialog").wait_for(state="visible")
        page.locator(".appletv-keyboard-dialog .keyboard-inline-close").click()
        page.locator(".appletv-keyboard-dialog").wait_for(state="detached")
        page.evaluate("card.hass={...hass}")
        assert page.locator(".appletv-keyboard-dialog").count()==0
        page.evaluate("hass={...hass,states:{...hass.states,\'binary_sensor.tv_keyboard_focused\':{state:\'off\',attributes:{}}}};card.hass=hass;card._toggleRemote()")
        c.locator(".remote-panel [data-command=close]").click()
        assert c.locator(".remote-panel").count()==0
        page.evaluate("card.setConfig({...config,show_remote:true,remote_size:\'full\'});card._toggleRemote()")
        assert c.locator(".remote-panel [data-command=power]").count()==1
        assert c.locator(".remote-panel [data-command=volume_up]").count()==1
        assert c.locator(".remote-panel [data-command=keyboard]").count()==1
        c.locator(".remote-panel [data-command=close]").click()
        page.evaluate("card._setVolume(.9)")
        assert page.evaluate("calls.at(-1).data.volume_level")==.5
        for design in ("classic","frosted","compact","launcher"):
            page.evaluate("(d)=>card.setConfig({...config,design:d})",design)
            assert c.locator("ha-card").get_attribute("data-design")==design
        page.evaluate("""() => {editor._groups.get('apps').parentElement.open=true;editor._moveApp(0,1)}""")
        assert page.evaluate("editor._config.app_launch_1")== "apple-tv"
        assert page.evaluate("editor._config.app_launch_2")== "netflix"
        assert page.evaluate("!editor._schema().playback.some(f=>f.name==='seek_back')")
        page.evaluate("editor._groups.get('playback').dispatchEvent(new CustomEvent('value-changed',{detail:{value:{show_skip:true}},bubbles:true}))")
        assert page.evaluate("editor._leafFields(editor._groups.get('playback').schema).some(f=>f.name==='seek_back')")
        page.evaluate("calls.length=0;editor._preview._power.click()")
        assert page.evaluate("calls.length")==0
        page.evaluate("card.remove()")
        assert page.evaluate("card._timer===0 && !card._busy && card._delays.size===0")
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
        for design in ("classic","frosted","compact","launcher"):
            for theme in ("dark","light"):
                page.evaluate("""([d,t])=>{document.body.className=t;card.setConfig({...config,design:d,show_progress:true,show_skip:true});setState(d==='launcher'?'idle':'playing',{media_title:'Example movie',media_duration:120,media_position:30,entity_picture:'/tools/demo-cover.svg'})}""",[design,theme])
                page.locator("body > appletv-player-card").screenshot(path=str(out/f"{width}-{theme}-{design}.png"),animations="disabled")
        page.evaluate("card.setConfig({...config,show_remote:true});setState('paused',{media_duration:120,media_position:30});card._toggleRemote()")
        page.locator("body > appletv-player-card").screenshot(path=str(out/f"{width}-remote.png"),animations="disabled")
        page.evaluate("card._toggleRemote()")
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

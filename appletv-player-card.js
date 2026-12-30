/* AppleTV Player Card - Home Assistant Lovelace */
(function () {
  'use strict';

  var VERSION = '1.8.2-dev';
  const I18N = {"en":{"power":"Power","play_pause":"Play/Pause","mute":"Mute","volume_down":"Volume down","volume_up":"Volume up","volume":"Volume","idle":"Idle","on":"On","buffering":"Buffering","wake_timeout":"Device did not wake","source_missing":"Source unavailable: ","invalid_action":"Invalid action","entity_required":"Please specify entity.","hide_off":"Hide when TV is off","hide_idle":"Hide when off or idle","always":"Always visible","off":"Off","standby":"Standby","disabled":"— Disabled —","name":"Name","button_text":"Button text","icon":"Icon","image_url":"Image URL","script":"Script entity (optional)","action":"Home Assistant action (e.g. media_player.play_media)","target":"Target","data":"Data","custom":"Custom: ","card_name":"Apple TV Player Card","entity":"Media player","remote_entity":"Remote","volume_entity":"Volume player","volume_visibility":"Volume visibility","ticker":"Scrolling text","remaining_time":"Remaining time","mute_button":"Mute button","shortcuts_states":"Shortcut states","custom_launchers":"Custom launchers","app_launch":"App slot"},"de":{"power":"Ein/Aus","play_pause":"Wiedergabe/Pause","mute":"Stummschalten","volume_down":"Leiser","volume_up":"Lauter","volume":"Lautstärke","idle":"Leerlauf","on":"An","buffering":"Lädt","wake_timeout":"Gerät nicht bereit","source_missing":"Quelle nicht verfügbar: ","invalid_action":"Ungültige Aktion","entity_required":"Bitte entity angeben.","hide_off":"Bei TV aus ausblenden","hide_idle":"Bei TV aus oder Leerlauf ausblenden","always":"Immer sichtbar","off":"Aus","standby":"Standby","disabled":"— Deaktiviert —","name":"Name","button_text":"Button-Text","icon":"Icon","image_url":"Bild-URL","script":"Script-Entität (optional)","action":"Home-Assistant-Aktion (z. B. media_player.play_media)","target":"Ziel","data":"Daten","custom":"Eigene: ","card_name":"Apple-TV-Player-Karte","entity":"Mediaplayer","remote_entity":"Fernbedienung","volume_entity":"Lautstärke-Entität","volume_visibility":"Lautstärke-Sichtbarkeit","ticker":"Laufschrift","remaining_time":"Restlaufzeit","mute_button":"Stummtaste","shortcuts_states":"Shortcut-Zustände","custom_launchers":"Eigene Shortcuts","app_launch":"App-Platz"},"it":{"power":"Accensione","play_pause":"Riproduci/Pausa","mute":"Silenzia","volume_down":"Abbassa volume","volume_up":"Alza volume","volume":"Volume","idle":"Inattivo","on":"Acceso","buffering":"Caricamento","wake_timeout":"Dispositivo non pronto","source_missing":"Sorgente non disponibile: ","invalid_action":"Azione non valida","entity_required":"Specificare entity.","hide_off":"Nascondi a TV spenta","hide_idle":"Nascondi se spento o inattivo","always":"Sempre visibile","off":"Spento","standby":"Standby","disabled":"— Disattivato —","name":"Nome","button_text":"Testo pulsante","icon":"Icona","image_url":"URL immagine","script":"Script (opzionale)","action":"Azione Home Assistant (es. media_player.play_media)","target":"Destinazione","data":"Dati","custom":"Personalizzato: ","card_name":"Scheda Apple TV Player","entity":"Lettore multimediale","remote_entity":"Telecomando","volume_entity":"Lettore volume","volume_visibility":"Visibilità volume","ticker":"Testo scorrevole","remaining_time":"Tempo residuo","mute_button":"Pulsante silenzioso","shortcuts_states":"Stati scorciatoie","custom_launchers":"Scorciatoie personalizzate","app_launch":"Slot app"},"es":{"power":"Encendido","play_pause":"Reproducir/Pausa","mute":"Silenciar","volume_down":"Bajar volumen","volume_up":"Subir volumen","volume":"Volumen","idle":"Inactivo","on":"Encendido","buffering":"Cargando","wake_timeout":"Dispositivo no disponible","source_missing":"Fuente no disponible: ","invalid_action":"Acción no válida","entity_required":"Indique entity.","hide_off":"Ocultar con TV apagado","hide_idle":"Ocultar apagado o inactivo","always":"Siempre visible","off":"Apagado","standby":"Espera","disabled":"— Desactivado —","name":"Nombre","button_text":"Texto del botón","icon":"Icono","image_url":"URL de imagen","script":"Script (opcional)","action":"Acción Home Assistant (p. ej. media_player.play_media)","target":"Destino","data":"Datos","custom":"Personalizado: ","card_name":"Tarjeta Apple TV Player","entity":"Reproductor","remote_entity":"Mando remoto","volume_entity":"Reproductor de volumen","volume_visibility":"Visibilidad del volumen","ticker":"Texto desplazable","remaining_time":"Tiempo restante","mute_button":"Botón silenciar","shortcuts_states":"Estados de accesos","custom_launchers":"Accesos personalizados","app_launch":"Ranura de aplicación"}};
  function language(h){const l=String(h?.language||'en').slice(0,2);return I18N[l]?l:'en';}
  function tr(h,key){return I18N[language(h)]?.[key]||I18N.en?.[key]||key;}
  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var DEFAULT_STATES = ['off', 'standby', 'idle'];
  var ASLEEP = { off: true, standby: true, unavailable: true, idle: true };
  var APP_LAUNCHERS = {
    'apple-tv': { label: 'Apple TV', icon: 'mdi:television-play', source: 'Apple TV' },
    netflix: { label: 'Netflix', icon: 'mdi:movie-open', source: 'Netflix' },
    'prime-video': { label: 'Prime Video', icon: 'mdi:amazon', source: 'Prime Video' },
    'apple-music': { label: 'Apple Music', icon: 'mdi:music', source: 'Music' },
    'app-store': { label: 'App Store', icon: 'mdi:apple', source: 'App Store' },
    arcade: { label: 'Apple Arcade', icon: 'mdi:gamepad-variant', source: 'Arcade' },
    photos: { label: 'Photos', icon: 'mdi:image', source: 'Photos' }
  };
  var STUB = {
    entity: 'media_player.appletv', remote_entity: '', volume_entity: 'media_player.arc',
    volume_visibility: 'off_idle', remaining_time: true, ticker: true, mute_button: false,
    shortcuts_states: DEFAULT_STATES.slice(), app_launch_1: 'apple-tv', app_launch_2: 'netflix',
    app_launch_3: 'prime-video', app_launch_4: '', app_launch_5: '', app_launch_6: '', custom_launchers: []
  };

  // V1.3 card layout and volume slider styling retained.
  var CSS = ['@media(prefers-reduced-motion:reduce){.mi.tick{animation:none;max-width:100%;overflow:hidden;text-overflow:ellipsis}}',
    ':host{display:block;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}',
    'ha-card{position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:clamp(4px,1.5cqi,12px);padding:clamp(6px,3cqi,16px);overflow:hidden;background:var(--card-background-color,var(--ha-card-background,var(--secondary-background-color)))}',
    '.art{flex:1 1 0;min-width:0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.art img.cover{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:12px}',
    '.art ha-icon.logo{--mdc-icon-size:clamp(64px,35cqb,180px);color:var(--primary-color)}',
    '[hidden]{display:none!important}',
    '.txt{text-align:center;flex:0 1 auto;min-width:0;max-width:100%}.asleep .txt{display:none}',
    '.mq{width:100%;overflow:hidden;white-space:nowrap}.mq.t{height:auto;min-height:20px;font-size:clamp(14px,4cqi,26px);font-weight:600;line-height:1.25;color:var(--primary-text-color)}.mq.s{height:auto;min-height:18px;font-size:clamp(11px,3cqi,18px);line-height:1.25;color:var(--secondary-text-color)}',
    '.mi{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:top}.mi.tick{max-width:none;overflow:visible;text-overflow:clip;will-change:transform;animation:tick var(--t,10s) linear infinite alternate}@keyframes tick{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--d,0px))}}',
    '.row{position:relative;display:flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:0;max-width:100%;gap:clamp(4px,2cqi,14px)}#power{position:absolute;right:0;top:0;z-index:5}',
    '.btn{flex:0 1 auto;width:clamp(36px,13cqb,64px);height:clamp(36px,13cqb,64px);border-radius:50%;border:0;padding:0;margin:0;cursor:pointer;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:var(--secondary-background-color);color:var(--primary-text-color);-webkit-tap-highlight-color:transparent}.btn ha-icon{--mdc-icon-size:clamp(20px,7cqb,30px);pointer-events:none}',
    '.btn.big{width:clamp(42px,17cqb,84px);height:clamp(42px,17cqb,84px);background:var(--primary-color);color:var(--text-primary-color,#fff)}.btn.big ha-icon{--mdc-icon-size:clamp(24px,9cqb,42px)}.btn.on{color:var(--primary-color)}.btn.sm{width:clamp(32px,10cqb,48px);height:clamp(32px,10cqb,48px)}.btn:active{opacity:.7}.btn[disabled]{opacity:.35;pointer-events:none}',
    '.remaining{min-width:0;white-space:nowrap;font-size:clamp(11px,3cqi,16px);color:var(--secondary-text-color)}',
    '.grid{display:grid;width:100%;height:100%;grid-auto-rows:minmax(0,1fr);align-content:stretch;gap:clamp(4px,1.8cqi,12px);overflow-y:auto}.tile{height:auto;min-height:0;border:0;margin:0;padding:clamp(4px,2cqi,8px);border-radius:16px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(3px,1.5cqb,8px);background:var(--secondary-background-color);color:var(--primary-text-color)}.tile ha-icon{--mdc-icon-size:clamp(20px,10cqb,40px)}.tile img{width:clamp(20px,10cqb,40px);height:clamp(20px,10cqb,40px);object-fit:contain}.tile span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(10px,3.5cqi,16px)}.tile.busy{opacity:.45;pointer-events:none}',
    '.sc #pp,.sc #mute,.sc #remaining{display:none}.vol{display:flex;align-items:center;flex:0 0 auto;min-width:0;width:100%;gap:clamp(4px,1.5cqi,10px)}.vol input{flex:1 1 auto;min-width:0;width:0;height:clamp(24px,8cqb,40px);margin:0;accent-color:var(--primary-color)}.vol .lbl{flex:0 0 auto;width:clamp(32px,10cqi,48px);text-align:right;font-size:clamp(11px,3cqi,16px);color:var(--secondary-text-color)}',
    '@container (max-height:280px){.vol{gap:3px}.vol .lbl{display:none}.mq.s{display:none}.remaining{display:none}.row{gap:clamp(4px,2cqi,12px)}}'
  ].join('\n');

  class AppleTvPlayerCard extends HTMLElement {
    static getConfigElement() { return document.createElement(EDITOR); }
    static getStubConfig() { return JSON.parse(JSON.stringify(STUB)); }
    constructor() { super(); this.attachShadow({ mode: 'open' }); this._built = false; this._dragging = false; this._busy = false; this._last = {}; this._tickKey = {}; this._timer = 0; this._generation=0; this._delays=new Map(); }
    setConfig(config) { if (!config || !config.entity) throw new Error(tr(this._hass,'entity_required')); this._cancel(); this._config = Object.assign({}, config); this._build(); this._buildTiles(); this._last = {}; if (this._hass) this._update(true); if(this.isConnected)this._startTimer(); }
    set hass(hass) { const changed=language(this._hass)!==language(hass);this._hass = hass; if (this._built) {this._labels();this._update(changed);} }
    getCardSize() { return 8; }
    _startTimer(){if(!this._timer)this._timer=setInterval(()=>{const e=this._hass?.states[this._config.entity];if(!document.hidden&&e?.state==='playing')this._updateRemaining(e.attributes||{},e.state,true);},1000);}
    connectedCallback(){if(this._built){this._startTimer();this._update(true);}if(typeof ResizeObserver!=='undefined'){this._resize=new ResizeObserver(()=>{this._tickKey={};if(this._built)this._update(true);});this._resize.observe(this);}}
    disconnectedCallback(){clearInterval(this._timer);this._timer=0;this._cancel();this._resize?.disconnect();this._dragging=false;}
    _cancel(){this._generation++;for(const [id,resolve] of this._delays){clearTimeout(id);resolve(false);}this._delays.clear();this._busy=false;this._grid?.querySelectorAll('.busy').forEach(t=>t.classList.remove('busy'));}
    _labels(){const l=language(this._hass);if(this._labelLang===l)return;this._labelLang=l;for(const [id,k] of Object.entries({power:'power',pp:'play_pause',mute:'mute',vm:'volume_down',vp:'volume_up',slider:'volume'}))this['_'+id].setAttribute('aria-label',tr(this._hass,k));}
    _error(e){this.dispatchEvent(new CustomEvent('hass-notification',{detail:{message:String(e?.message||e)},bubbles:true,composed:true}));}
    _build() {
      if (this._built) return;
      var root = this.shadowRoot;
      root.innerHTML = '<style>' + CSS + '</style><ha-card id="card"><button class="btn" id="power" aria-label="Power"><ha-icon icon="mdi:power"></ha-icon></button>' +
        '<div class="art"><img class="cover" id="art" alt="" decoding="async" hidden><ha-icon class="logo" id="logo" hidden></ha-icon><div class="grid" id="grid" hidden></div></div>' +
        '<div class="txt"><div class="mq t" id="title"><span class="mi"></span></div><div class="mq s" id="sub"><span class="mi"></span></div></div>' +
        '<div class="row"><button class="btn sm" id="mute" aria-label="Stummschalten"><ha-icon id="muteIcon" icon="mdi:volume-off"></ha-icon></button><button class="btn big" id="pp" aria-label="Play/Pause"><ha-icon id="ppi" icon="mdi:play"></ha-icon></button><span class="remaining" id="remaining" hidden></span></div>' +
        '<div class="vol" id="vol"><button class="btn sm" id="vm" aria-label="Leiser"><ha-icon icon="mdi:volume-minus"></ha-icon></button><input id="slider" type="range" min="0" max="100" step="1" value="0"><button class="btn sm" id="vp" aria-label="Lauter"><ha-icon icon="mdi:volume-plus"></ha-icon></button><span class="lbl" id="lbl">–</span></div></ha-card>';
      var q = (id) => root.getElementById(id);
      ['card','art','logo','grid','title','sub','power','pp','ppi','mute','muteIcon','remaining','vol','slider','lbl','vm','vp'].forEach((id) => { this['_' + id] = q(id); });
      this._power.onclick = () => this._onPower(); this._pp.onclick = () => this._call(this._config.entity, 'media_play_pause'); this._mute.onclick = () => this._toggleMute();
      this._vm.onclick = () => this._nudge(-0.03); this._vp.onclick = () => this._nudge(0.03);
      this._slider.oninput = () => { this._dragging = true; this._lbl.textContent = this._slider.value + ' %'; };
      this._slider.onchange = () => { this._dragging = false; this._setVolume(Number(this._slider.value) / 100); };
      this._art.onerror=()=>{this._failedArt=this._artUrl;this._update(true);};this._slider.setAttribute('aria-label','Volume');this._slider.addEventListener('pointercancel',()=>{this._dragging=false;this._update(true);});this._built = true;this._labels();
    }
    _customLaunchers() { return Array.isArray(this._config.custom_launchers) ? this._config.custom_launchers.filter((item) => item && item.friendly_name) : []; }
    _resolveLauncher(value) {
      if (typeof value !== 'string' || !value) return null;
      if (APP_LAUNCHERS[value]) return Object.assign({ kind: 'app' }, APP_LAUNCHERS[value]);
      var prefix = 'customlauncher ';
      if (value.indexOf(prefix) === 0) { var custom = this._customLaunchers().find((item) => item.friendly_name === value.slice(prefix.length)); if (custom) return Object.assign({ kind: 'custom' }, custom); }
      return null;
    }
    _configuredLaunchers() {
      var configured = [];
      for (var i = 1; i <= 6; i++) { var launcher = this._resolveLauncher(this._config['app_launch_' + i]); if (launcher) { launcher.slot = i; configured.push(launcher); } }
      if (!configured.length && Array.isArray(this._config.shortcuts)) return this._config.shortcuts.filter((item) => item && item.name).map((item) => Object.assign({ kind: 'legacy' }, item));
      return configured;
    }
    _buildTiles() {
      var grid = this._grid; while (grid.firstChild) grid.removeChild(grid.firstChild);
      var launchers = this._launchers = this._configuredLaunchers();
      grid.style.gridTemplateColumns = 'repeat(' + (Number(this._config.shortcut_columns) || (launchers.length <= 4 ? 2 : 3)) + ',minmax(0,1fr))';
      launchers.forEach((launcher) => {
        var tile = document.createElement('button'); tile.className = 'tile';
        var label = launcher.kind === 'custom' ? (launcher.label || launcher.friendly_name) : launcher.label || launcher.name;
        tile.setAttribute('aria-label', label);
        var imagePath = launcher.image_path || launcher.image;
        if (imagePath) { var image = document.createElement('img'); image.src = imagePath; image.alt = ''; tile.appendChild(image); }
        else { var icon = document.createElement('ha-icon'); icon.setAttribute('icon', launcher.icon || 'mdi:play-circle-outline'); tile.appendChild(icon); }
        var caption = document.createElement('span'); caption.textContent = label; tile.appendChild(caption);
        tile.addEventListener('click', () => this._runShortcut(launcher, tile)); grid.appendChild(tile);
      });
    }
    _domain(id) { return String(id || '').split('.')[0]; }
    _service(domain,service,data){try{return Promise.resolve(this._hass.callService(domain,service,data));}catch(e){return Promise.reject(e);}}
    _call(id,service,extra){if(!this._hass||!id)return Promise.resolve();return this._service(this._domain(id),service,{entity_id:id,...extra}).catch(e=>this._error(e));}
    _delay(ms,token){if(token!==this._generation||!this.isConnected)return Promise.resolve(false);return new Promise(resolve=>{const id=setTimeout(()=>{this._delays.delete(id);resolve(token===this._generation&&this.isConnected);},ms);this._delays.set(id,resolve);});}
    async _wake(id,token){if(!id)return true;const awake=()=>{const e=this._hass.states[id];return e&&!['off','standby','unknown','unavailable'].includes(e.state);};if(awake())return true;await this._service(this._domain(id),'turn_on',{entity_id:id});for(let i=0;i<40;i++){if(token!==this._generation)return false;if(awake())return true;if(!await this._delay(250,token))return false;}throw Error(tr(this._hass,'wake_timeout'));}
    async _runShortcut(launcher,tile){
      if(this._busy||!this._hass)return;const token=++this._generation,id=this._config.entity;this._busy=true;tile.classList.add('busy');const call=(service,data)=>this._service(this._domain(id),service,{entity_id:id,...data});
      try{
        if(launcher.kind==='custom'&&launcher.script)await this._service('script','turn_on',{entity_id:launcher.script,...launcher.data});
        else if(launcher.kind==='custom'&&launcher.action){const [domain,service]=launcher.action.split('.');if(!domain||!service)throw Error(tr(this._hass,'invalid_action'));await this._service(domain,service,{...launcher.target,...launcher.data});}
        else {if(!await this._wake(this._config.remote_entity,token)||!await this._wake(id,token)||token!==this._generation)return;
          if(launcher.kind==='app'){const list=this._hass.states[id]?.attributes?.source_list;const source=Array.isArray(list)&&list.length?list.find(x=>String(x).toLowerCase()===launcher.source.toLowerCase()):launcher.source;if(!source)throw Error(tr(this._hass,'source_missing')+launcher.source);await call('select_source',{source});}
          else if(launcher.service){const [domain,service]=launcher.service.split('.');await this._service(domain,service,launcher.service_data||{});}
          else{if(launcher.source)await call('select_source',{source:launcher.source});if(launcher.media_content_id){if(launcher.source&&!await this._delay(5000,token))return;await call('play_media',{media_content_type:launcher.media_content_type||(launcher.source?'music':'app'),media_content_id:launcher.media_content_id});}}
        }
      }catch(e){if(token===this._generation)this._error(e);}finally{if(token===this._generation){this._busy=false;tile.classList.remove('busy');}}
    }
    async _onPower(){const id=this._config.entity,state=this._hass?.states[id]?.state;if(!state||['unknown','unavailable'].includes(state))return;this._cancel();const token=this._generation;try{const on=['off','standby'].includes(state);if(on&&!await this._wake(this._config.remote_entity,token))return;if(token===this._generation)await this._service(this._domain(id),on?'turn_on':'turn_off',{entity_id:id});}catch(e){if(token===this._generation)this._error(e);}}
    _setVolume(value) { this._call(this._config.volume_entity, 'volume_set', { volume_level: Math.round(Math.max(0, Math.min(1, value)) * 100) / 100 }); }
    _nudge(delta) { var value = Math.max(0, Math.min(1, Number(this._slider.value) / 100 + delta)); this._slider.value = Math.round(value * 100); this._lbl.textContent = this._slider.value + ' %'; this._setVolume(value); }
    _toggleMute() { var id = this._config.volume_entity, state = id && this._hass && this._hass.states[id]; this._call(id, 'volume_mute', { is_volume_muted: !(state && state.attributes && state.attributes.is_volume_muted) }); }
    _appName(attributes) { return String(attributes.app_name || attributes.app_id || attributes.source || '').trim(); }
    _remainingSeconds(attributes, state) {
      var duration = Number(attributes.media_duration != null ? attributes.media_duration : attributes.media_content_duration != null ? attributes.media_content_duration : attributes.duration);
      var position = attributes.media_position != null ? attributes.media_position : attributes.media_position_seconds != null ? attributes.media_position_seconds : attributes.position;
      if (position == null && attributes.media_position_ms != null) position = Number(attributes.media_position_ms) / 1000;
      position = position == null ? 0 : Number(position);
      if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(position)) return NaN;
      if (state === 'playing' && attributes.media_position_updated_at) { var elapsed = (Date.now() - Date.parse(attributes.media_position_updated_at)) / 1000; if (Number.isFinite(elapsed) && elapsed > 0) position += elapsed; }
      return Math.max(0, duration - position);
    }
    _formatTime(seconds) { seconds = Math.floor(seconds); return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'); }
    _update(force) {
      var hass = this._hass, config = this._config; if (!hass || !config) return;
      var entity = hass.states[config.entity], volume = config.volume_entity && hass.states[config.volume_entity];
      if (!force && entity === this._last.entity && volume === this._last.volume) return;
      this._last = { entity: entity, volume: volume };
      var rawState = entity ? entity.state : 'unavailable', attributes = entity && entity.attributes || {}, app = this._appName(attributes);
      var netflixIdle = rawState === 'idle' && /netflix/i.test(app), active = rawState === 'playing' || rawState === 'paused' || netflixIdle;
      var asleep = (!!ASLEEP[rawState] && !netflixIdle) || rawState === 'off' || rawState === 'standby' || rawState === 'unavailable';
      this._card.classList.toggle('asleep', asleep && !active);
      var shortcutStates = Array.isArray(config.shortcuts_states) ? config.shortcuts_states : DEFAULT_STATES;
      var shortcutsMode = this._launchers.length > 0 && shortcutStates.indexOf(rawState) !== -1 && !netflixIdle;
      this._card.classList.toggle('sc', shortcutsMode); this._grid.hidden = !shortcutsMode;
      var title = '', subtitle = '';
      if (active) { title = attributes.media_title || attributes.media_series_title || app || attributes.friendly_name || config.entity; var secondary = attributes.media_artist || attributes.media_series_title || attributes.media_album_name; if (secondary && secondary !== title) subtitle = secondary; if (app && app !== title) subtitle += (subtitle ? ' · ' : '') + app; }
      else if (rawState === 'idle') title = app || tr(this._hass,'idle');
      else if (!asleep) { title = attributes.friendly_name || config.entity; subtitle = rawState === 'on' ? tr(this._hass,'on') : rawState === 'buffering' ? tr(this._hass,'buffering') : rawState; }
      this._setText(this._title, asleep ? '' : title, rawState === 'playing' && config.ticker !== false, 'title');
      this._setText(this._sub, asleep ? '' : subtitle, rawState === 'playing' && config.ticker !== false, 'subtitle');
      var picture = active && attributes.entity_picture ? (typeof hass.hassUrl === 'function' ? hass.hassUrl(attributes.entity_picture) : attributes.entity_picture) : '';
      if (picture !== this._artUrl) { this._failedArt=null; this._artUrl = picture; if (picture) this._art.src = picture; else this._art.removeAttribute('src'); }
      const showPicture=!!picture&&this._failedArt!==picture;this._art.hidden=!showPicture;const lowerApp=[attributes.app_name,attributes.app_id,attributes.source].filter(Boolean).join(' ').toLowerCase();const aliases={'apple-tv':['com.apple.tv','apple tv'],'netflix':['netflix'],'prime-video':['prime video','amazon','primevideo'],'apple-music':['com.apple.music','apple music','music'],'app-store':['app store','appstore'],'arcade':['arcade'],'photos':['photos']};const key=Object.keys(aliases).find(k=>aliases[k].some(a=>lowerApp.includes(a)));const logo=APP_LAUNCHERS[key];const showLogo=!shortcutsMode&&!showPicture&&!['off','standby','unavailable','unknown'].includes(rawState);this._logo.hidden=!showLogo;if(showLogo){const icon=logo?.icon||'mdi:play-circle-outline';if(this._logo.getAttribute('icon')!==icon)this._logo.setAttribute('icon',icon);}
      this._updateRemaining(attributes,rawState,active);
      var iconName = rawState === 'playing' ? 'mdi:pause' : 'mdi:play'; if (iconName !== this._ppIcon) { this._ppIcon = iconName; this._ppi.setAttribute('icon', iconName); }
      this._pp.disabled = ['unavailable','unknown','off','standby'].includes(rawState) || shortcutsMode; this._power.disabled = ['unavailable','unknown'].includes(rawState); this._power.classList.toggle('on', !['off','standby','unknown','unavailable'].includes(rawState));this._power.setAttribute('aria-pressed',String(!['off','standby','unknown','unavailable'].includes(rawState)));
      this._mute.hidden = config.mute_button !== true || !config.volume_entity;this._mute.disabled=!volume||['unavailable','unknown'].includes(volume.state)||(typeof volume.attributes?.supported_features==='number'&&!(volume.attributes.supported_features&8));
      this._muteIcon.setAttribute('icon', volume && volume.attributes && volume.attributes.is_volume_muted ? 'mdi:volume-mute' : 'mdi:volume-off');
      var visibility = config.volume_visibility || 'off_idle';
      this._vol.hidden = !config.volume_entity || (visibility === 'off' && ['off','standby','unknown','unavailable'].includes(rawState)) || (visibility === 'off_idle' && (asleep || (rawState === 'idle' && !netflixIdle)));
      if (config.volume_entity) { var level = volume && volume.attributes && volume.attributes.volume_level, validLevel = Number.isFinite(level)&&!['unavailable','unknown'].includes(volume?.state); this._slider.disabled = this._vm.disabled = this._vp.disabled = !validLevel||(typeof volume.attributes?.supported_features==='number'&&!(volume.attributes.supported_features&4)); if (!this._dragging) { this._slider.value = validLevel ? Math.round(level * 100) : 0; this._lbl.textContent = validLevel ? Math.round(level * 100) + ' %' : '–'; } }
    }
    _updateRemaining(attributes,state,active){const remaining=this._remainingSeconds(attributes,state);const hidden=this._config.remaining_time===false||!active||!Number.isFinite(remaining)||remaining<=0;if(this._remaining.hidden!==hidden)this._remaining.hidden=hidden;if(!hidden){const text='−'+this._formatTime(remaining);if(this._remaining.textContent!==text)this._remaining.textContent=text;}}
    _setText(element, text, allowTicker, key) {
      var span = element.firstChild, value = text || '\u00a0', cacheKey = value + '|' + (allowTicker ? 1 : 0);
      if (this._tickKey[key] === cacheKey) return; this._tickKey[key] = cacheKey; span.textContent = value; span.classList.remove('tick'); span.style.removeProperty('--d'); span.style.removeProperty('--t'); if (!allowTicker) return;
      requestAnimationFrame(() => { var overflow = span.scrollWidth - element.clientWidth; if (overflow > 4) { span.style.setProperty('--d', -overflow + 'px'); span.classList.add('tick'); } });
    }
  }

  var SCHEMA = [
    { name: 'entity', required: true, selector: { entity: { domain: 'media_player' } } },
    { name: 'remote_entity', selector: { entity: { domain: 'remote' } } },
    { name: 'volume_entity', selector: { entity: { domain: 'media_player' } } },
    { name: 'volume_visibility', selector: { select: { options: [{ value: 'off', label: 'Bei TV aus ausblenden' }, { value: 'off_idle', label: 'Bei TV aus oder Leerlauf ausblenden' }, { value: 'always', label: 'Immer sichtbar' }] } } },
    { name: 'ticker', selector: { boolean: {} } }, { name: 'remaining_time', selector: { boolean: {} } }, { name: 'mute_button', selector: { boolean: {} } },
    { name: 'shortcuts_states', selector: { select: { multiple: true, mode: 'list', options: [{ value: 'off', label: 'Aus' }, { value: 'standby', label: 'Standby' }, { value: 'idle', label: 'Leerlauf' }] } } }
  ];
  var APP_OPTIONS = [{ value: '', label: '— Deaktiviert —' }].concat(Object.keys(APP_LAUNCHERS).map((key) => ({ value: key, label: APP_LAUNCHERS[key].label })));
  class AppleTvPlayerCardEditor extends HTMLElement {
    setConfig(config) { this._config = Object.assign({}, config); this._render(); }
    set hass(hass) { const changed=language(this._hass)!==language(hass);this._hass=hass;if(this._form&&!changed)this._form.hass=hass;else this._render(); }
    _render() {
      if (!this._config) return;
      
      var schema = SCHEMA.slice();
      schema.push({ name: 'custom_launchers', selector: { object: { multiple: true, label_field: 'friendly_name', fields: {
        friendly_name: { label: 'Name', required: true, selector: { text: {} } }, label: { label: 'Button-Text', selector: { text: {} } }, icon: { label: 'Icon', selector: { icon: {} } }, image_path: { label: 'Bild-URL', selector: { text: {} } },
        script: { label: 'Script-Entität (optional)', selector: { entity: { domain: 'script' } } }, action: { label: 'Home-Assistant-Aktion (z. B. media_player.play_media)', selector: { text: {} } }, target: { label: 'Ziel', selector: { object: {} } }, data: { label: 'Daten', selector: { object: {} } }
      } } } });
      var customs = Array.isArray(this._config.custom_launchers) ? this._config.custom_launchers.filter((item) => item && item.friendly_name) : [];
      for (var slot = 1; slot <= 6; slot++) { var options = APP_OPTIONS.concat(customs.map((item) => ({ value: 'customlauncher ' + item.friendly_name, label: tr(this._hass,'custom') + item.friendly_name }))); schema.push({ name: 'app_launch_' + slot, selector: { select: { options: options } } }); }
      var form = this._form || document.createElement('ha-form'); const labels={"Power":"power","Play/Pause":"play_pause","Stummschalten":"mute","Leiser":"volume_down","Lauter":"volume_up","Volume":"volume","Leerlauf":"idle","An":"on","Lädt":"buffering","Device did not wake":"wake_timeout","Source unavailable: ":"source_missing","Invalid action":"invalid_action","Bitte \"entity\" angeben.":"entity_required","Bei TV aus ausblenden":"hide_off","Bei TV aus oder Leerlauf ausblenden":"hide_idle","Immer sichtbar":"always","Aus":"off","Standby":"standby","— Deaktiviert —":"disabled","Name":"name","Button-Text":"button_text","Icon":"icon","Bild-URL":"image_url","Script-Entität (optional)":"script","Home-Assistant-Aktion (z. B. media_player.play_media)":"action","Ziel":"target","Daten":"data","Custom: ":"custom","Apple-TV-Player-Karte":"card_name"};const localize=o=>{if(Array.isArray(o))return o.map(localize);if(o&&typeof o==='object')return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='label'&&labels[v]?tr(this._hass,labels[v]):localize(v)]));return o;};form.schema=localize(schema);form.computeLabel=field=>tr(this._hass,field.name.startsWith('app_launch_')?'app_launch':field.name)+(field.name.startsWith('app_launch_')?' '+field.name.split('_').at(-1):'');
      form.data = Object.assign({ ticker: true, remaining_time: true, volume_visibility: 'off_idle', mute_button: false, shortcuts_states: DEFAULT_STATES.slice() }, this._config);
      form.hass = this._hass;
      if(!this._form)form.addEventListener('value-changed', (event) => { event.stopPropagation(); var config = Object.assign({}, this._config, event.detail.value); const changed=JSON.stringify(this._config.custom_launchers)!==JSON.stringify(config.custom_launchers);this._config = config; if(changed)this._render(); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: config }, bubbles: true, composed: true })); });
      if(!this._form){this._form = form; this.appendChild(form);}
    }
  }
  if (!customElements.get(TYPE)) customElements.define(TYPE, AppleTvPlayerCard);
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, AppleTvPlayerCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TYPE, name: 'Apple TV Player Card', description: 'Apple TV Player Card v' + VERSION, preview: false });
})();

  class AppleTvPlayerCard extends HTMLElement {
    static getConfigElement() { return document.createElement(EDITOR); }
    static getStubConfig() { return JSON.parse(JSON.stringify(STUB)); }
    constructor() { super(); this.attachShadow({ mode: 'open' }); this._built = false; this._dragging = false; this._busy = false; this._last = {}; this._tickKey = {}; this._timer = 0; this._generation=0; this._visible=true; this._volumeChoice=null; this._delays=new Map(); }
    setConfig(config) { if (!config || !config.entity) throw new Error(tr(this._hass,'entity_required')); this._cancel(); this._closeKeyboard();this._keyboardDismissed=false;this._keyboardFocused=false;this._keyboardLookupGeneration=(this._keyboardLookupGeneration||0)+1;this._keyboardLookupPending=false;this._keyboardLookupKey=null;this._keyboardRegistry=null;this._config = Object.assign({}, config); this._build(); this._applyDesign(); this._buildTiles(); this._last = {}; if (this._hass) this._update(true); if(this.isConnected){this._startTimer();this._resolveKeyboardRegistry();this._updateKeyboard();} }
    set hass(hass) { const changed=language(this._hass)!==language(hass);this._hass = hass; this._resolveKeyboardRegistry();this._updateKeyboard(); if (this._built) {this._labels();this._update(changed);} }
    getCardSize() { return 8; }
    _startTimer(){if(!this._timer){this._timer=1;CLOCK.add(this);}}
    _clock(){const e=this._hass?.states[this._config?.entity];if(this._visible&&!document.hidden&&e?.state==='playing'){this._updateRemaining(e.attributes||{},e.state,true);this._progress(e);}}
    connectedCallback(){if(this._built){this._startTimer();this._update(true);this._resolveKeyboardRegistry();this._updateKeyboard();}if(typeof ResizeObserver!=='undefined'){this._resize=new ResizeObserver(()=>{this._tickKey={};if(this._built)this._update(true);});this._resize.observe(this);}if(typeof IntersectionObserver!=='undefined'){this._intersection=new IntersectionObserver(entries=>{this._visible=entries[0].isIntersecting;this._card?.classList.toggle('offscreen',!this._visible);if(this._visible){this._clock();this._updateKeyboard();}});this._intersection.observe(this);}}
    disconnectedCallback(){this._closeKeyboard();this._keyboardLookupGeneration++;this._keyboardLookupPending=false;this._keyboardLookupKey=null;CLOCK.delete(this);this._timer=0;this._cancel();this._resize?.disconnect();this._intersection?.disconnect();this._dragging=false;this._seekDragging=false;}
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
      this._power.onclick = () => this._powerRequest(); this._pp.onclick = () => this._call(this._config.entity, 'media_play_pause'); this._mute.onclick = () => this._toggleMute();
      this._vm.onclick = () => this._nudge(-0.03); this._vp.onclick = () => this._nudge(0.03);
      this._slider.oninput = () => { this._dragging = true; this._lbl.textContent = this._slider.value + ' %'; };
      this._slider.onchange = () => { this._dragging = false; this._setVolume(Number(this._slider.value) / 100); };
      this._art.onerror=()=>{this._failedImages ||= new Set();if(this._failedImages.size>=32)this._failedImages.clear();this._failedImages.add(this._artUrl);this._update(true);};this._slider.setAttribute('aria-label','Volume');this._slider.addEventListener('pointercancel',()=>{this._dragging=false;this._update(true);});this._built = true;this._enhance();this._labels();
    }
    _customLaunchers() { return Array.isArray(this._config.custom_launchers) ? this._config.custom_launchers.filter((item) => item && item.friendly_name) : []; }
    _resolveLauncher(value) {
      if (typeof value !== 'string' || !value) return null;
      if(value.startsWith('source:'))return {kind:'app',label:value.slice(7),source:value.slice(7),icon:'mdi:apps'}; if (APP_LAUNCHERS[value]) return Object.assign({ kind: 'app' }, APP_LAUNCHERS[value]);
      var prefix = 'customlauncher ';
      if (value.indexOf(prefix) === 0) { var custom = this._customLaunchers().find((item) => item.friendly_name === value.slice(prefix.length)); if (custom) return Object.assign({ kind: 'custom' }, custom); }
      return null;
    }
    _configuredLaunchers() {
      var configured = [];
      for (var i = 1; i <= 10; i++) { var launcher = this._resolveLauncher(this._config['app_launch_' + i]); if (launcher) { launcher.slot = i; configured.push(launcher); } }
      if (!configured.length && Array.isArray(this._config.shortcuts)) return this._config.shortcuts.filter((item) => item && item.name).slice(0,10).map((item) => Object.assign({ kind: 'legacy' }, item));
      return configured;
    }
    _buildTiles() {
      var grid = this._grid; while (grid.firstChild) grid.removeChild(grid.firstChild);
      var launchers = this._launchers = this._configuredLaunchers();
      grid.style.gridTemplateColumns = 'repeat(' + (clamp(Math.floor(Number(this._config.shortcut_columns)|| (launchers.length <= 4 ? 2 : 3)),1,6)) + ',minmax(0,1fr))';
      launchers.forEach((launcher) => {
        var tile = document.createElement('button'); tile.className = 'tile';
        var label = launcher.kind === 'custom' ? (launcher.label || launcher.friendly_name) : launcher.label || launcher.name;
        tile.setAttribute('aria-label', label);
        var imagePath = this._appImage(launcher.source||label)||launcher.image_path||launcher.image||(this._config.app_button_style!=='icon'&&this._config.app_button_style!=='text'?(appBadge(launcher.source)||appBadge(label)):'');
        const visual=document.createElement('div');visual.className='app-visual';tile.appendChild(visual);
        if (imagePath) { var image = document.createElement('img'); image.src = imagePath; image.alt = ''; image.onerror=()=>{image.remove();const icon=document.createElement('ha-icon');icon.setAttribute('icon',launcher.icon||'mdi:apps');visual.appendChild(icon);};visual.appendChild(image); }
        else { var icon = document.createElement('ha-icon'); icon.setAttribute('icon', launcher.icon || 'mdi:play-circle-outline'); visual.appendChild(icon); }
        var caption = document.createElement('span'); caption.textContent = label; tile.appendChild(caption);
        tile.addEventListener('click', () => {this._haptic();if(!this._config.editor_preview)this._runShortcut(launcher, tile);}); grid.appendChild(tile);
      });
    }
    _domain(id) { return String(id || '').split('.')[0]; }
    _service(domain,service,data){try{return Promise.resolve(this._hass.callService(domain,service,data));}catch(e){return Promise.reject(e);}}
    _call(id,service,extra){if(!this._hass||!id||this._config.editor_preview)return Promise.resolve();this._haptic();return this._service(this._domain(id),service,{entity_id:id,...extra}).catch(e=>this._error(e));}
    _delay(ms,token){if(token!==this._generation||!this.isConnected)return Promise.resolve(false);return new Promise(resolve=>{const id=setTimeout(()=>{this._delays.delete(id);resolve(token===this._generation&&this.isConnected);},ms);this._delays.set(id,resolve);});}
    async _wake(id,token){if(!id)return true;const awake=()=>{const e=this._hass.states[id];return e&&!['off','standby','unknown','unavailable'].includes(e.state);};if(awake())return true;await this._service(this._domain(id),'turn_on',{entity_id:id});for(let i=0;i<40;i++){if(token!==this._generation)return false;if(awake())return true;if(!await this._delay(250,token))return false;}throw Error(tr(this._hass,'wake_timeout'));}
    async _runShortcut(launcher,tile){
      if(this._busy||!this._hass||this._config.editor_preview)return;const token=++this._generation,id=this._config.entity;this._busy=true;tile.classList.add('busy');const call=(service,data)=>this._service(this._domain(id),service,{entity_id:id,...data});
      try{
        if(launcher.kind==='custom'&&launcher.script)await this._service('script','turn_on',{entity_id:launcher.script,...launcher.data});
        else if(launcher.kind==='custom'&&launcher.action){const [domain,service]=launcher.action.split('.');if(!domain||!service)throw Error(tr(this._hass,'invalid_action'));await this._service(domain,service,{...launcher.target,...launcher.data});}
        else {if(!await this._wake(this._remoteId(),token)||!await this._wake(id,token)||token!==this._generation)return;
          if(launcher.kind==='app'){const list=this._hass.states[id]?.attributes?.source_list;const norm=x=>String(x).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();const candidates=[launcher.source,...(launcher.aliases||[])].map(norm);const source=Array.isArray(list)?list.find(x=>candidates.includes(norm(x))):undefined;if(source)await call('select_source',{source});else if(launcher.appId)await call('play_media',{media_content_type:'app',media_content_id:launcher.appId});else if(!Array.isArray(list)||!list.length)await call('select_source',{source:launcher.source});else throw Error(tr(this._hass,'source_missing')+launcher.source);}
          else if(launcher.service){const [domain,service]=launcher.service.split('.');await this._service(domain,service,launcher.service_data||{});}
          else{if(launcher.source)await call('select_source',{source:launcher.source});if(launcher.media_content_id){if(launcher.source&&!await this._delay(5000,token))return;await call('play_media',{media_content_type:launcher.media_content_type||(launcher.source?'music':'app'),media_content_id:launcher.media_content_id});}}
        }
      }catch(e){if(token===this._generation)this._error(e);}finally{if(token===this._generation){this._busy=false;tile.classList.remove('busy');}}
    }
    async _onPower(){if(this._config.editor_preview)return;const id=this._config.entity,state=this._hass?.states[id]?.state;if(!state||['unknown','unavailable'].includes(state))return;this._cancel();const token=this._generation;try{const on=['off','standby'].includes(state);if(on&&!await this._wake(this._remoteId(),token))return;if(token===this._generation)await this._service(this._domain(id),on?'turn_on':'turn_off',{entity_id:id});}catch(e){if(token===this._generation)this._error(e);}}
    _setVolume(value) { this._call(this._volumeId(), 'volume_set', { volume_level: Math.round(Math.max(0, Math.min(this._volumeLimit(), value)) * 100) / 100 }); }
    _nudge(delta) { var value = Math.max(0, Math.min(this._volumeLimit(), Number(this._slider.value) / 100 + delta)); this._slider.value = Math.round(value * 100); this._lbl.textContent = this._slider.value + ' %'; this._setVolume(value); }
    _toggleMute() { var id = this._volumeId(), state = id && this._hass && this._hass.states[id]; this._call(id, 'volume_mute', { is_volume_muted: !(state && state.attributes && state.attributes.is_volume_muted) }); }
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
      var entity = hass.states[config.entity], volume = this._volumeId() && hass.states[this._volumeId()], remote=hass.states[this._remoteId()];
      if (!force && entity === this._last.entity && volume === this._last.volume && remote===this._last.remote) return;
      this._last = { entity, volume, remote };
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
      this._setText(this._title, asleep ? '' : title, rawState === 'playing' && config.ticker !== false && !config.low_performance_mode, 'title');
      this._setText(this._sub, asleep ? '' : subtitle, rawState === 'playing' && config.ticker !== false && !config.low_performance_mode, 'subtitle');
      const rawPicture=active&&attributes.entity_picture?(typeof hass.hassUrl==='function'?hass.hassUrl(attributes.entity_picture):attributes.entity_picture):'';const candidates=active?[rawPicture,this._appImage(app),this._appImage(attributes.app_id),appBadge(app),appBadge(attributes.source),appBadge(attributes.app_id),config.fallback_artwork]:[];const picture=candidates.find(url=>url&&!this._failedImages?.has(url))||'';if(picture!==this._artUrl){this._artUrl=picture;if(picture)this._setArtwork(picture);else this._art.removeAttribute('src');}const showPicture=!!picture;this._art.hidden=!showPicture;const lowerApp=[attributes.app_name,attributes.app_id,attributes.source].filter(Boolean).join(' ').toLowerCase();const aliases={'apple-tv':['com.apple.tv','apple tv'],'netflix':['netflix'],'prime-video':['prime video','amazon','primevideo'],'apple-music':['com.apple.music','apple music','music'],'app-store':['app store','appstore'],'arcade':['arcade'],'photos':['photos']};const key=Object.keys(aliases).find(k=>aliases[k].some(a=>lowerApp.includes(a)));const logo=APP_LAUNCHERS[key];const showLogo=!shortcutsMode&&!showPicture&&!['off','standby','unavailable','unknown'].includes(rawState);this._logo.hidden=!showLogo;if(showLogo){const icon=logo?.icon||'mdi:play-circle-outline';if(this._logo.getAttribute('icon')!==icon)this._logo.setAttribute('icon',icon);}
      this._updateRemaining(attributes,rawState,active);this._updateExtras(entity,shortcutsMode);
      var iconName = rawState === 'playing' ? 'mdi:pause' : 'mdi:play'; if (iconName !== this._ppIcon) { this._ppIcon = iconName; this._ppi.setAttribute('icon', iconName); }
      this._pp.disabled = ['unavailable','unknown','off','standby'].includes(rawState) || shortcutsMode; this._power.disabled = ['unavailable','unknown'].includes(rawState); this._power.classList.toggle('on', !['off','standby','unknown','unavailable'].includes(rawState));const pressed=String(!['off','standby','unknown','unavailable'].includes(rawState));if(this._power.getAttribute('aria-pressed')!==pressed)this._power.setAttribute('aria-pressed',pressed);
      this._mute.hidden = config.show_volume===false || config.mute_button !== true || !this._volumeId();this._mute.disabled=!volume||['unavailable','unknown'].includes(volume.state)||(typeof volume.attributes?.supported_features==='number'&&!(volume.attributes.supported_features&8));
      const muteIcon=volume?.attributes?.is_volume_muted?'mdi:volume-mute':'mdi:volume-off';if(this._muteIcon.getAttribute('icon')!==muteIcon)this._muteIcon.setAttribute('icon',muteIcon);
      var visibility = config.volume_visibility || 'off_idle';
      this._vol.hidden = config.show_volume===false || !this._volumeId() || (visibility === 'off' && ['off','standby','unknown','unavailable'].includes(rawState)) || (visibility === 'off_idle' && (asleep || (rawState === 'idle' && !netflixIdle)));
      if (this._volumeId()) { var level = volume && volume.attributes && volume.attributes.volume_level, validLevel = Number.isFinite(level)&&!['unavailable','unknown'].includes(volume?.state); this._slider.disabled = this._vm.disabled = this._vp.disabled = !validLevel||(typeof volume.attributes?.supported_features==='number'&&!(volume.attributes.supported_features&4)); if (!this._dragging) { const v=validLevel?Math.round(level*100):0;const label=validLevel?v+' %':'–';if(Number(this._slider.value)!==v)this._slider.value=v;if(this._lbl.textContent!==label)this._lbl.textContent=label; } }
    }
    _updateRemaining(attributes,state,active){const remaining=this._remainingSeconds(attributes,state);const hidden=this._config.remaining_time===false||!active||!Number.isFinite(remaining)||remaining<=0;if(this._remaining.hidden!==hidden)this._remaining.hidden=hidden;if(!hidden){const text='−'+this._formatTime(remaining);if(this._remaining.textContent!==text)this._remaining.textContent=text;}}
    _setText(element, text, allowTicker, key) {
      var span = element.firstChild, value = text || '\u00a0', cacheKey = value + '|' + (allowTicker ? 1 : 0);
      if (this._tickKey[key] === cacheKey) return; this._tickKey[key] = cacheKey; span.textContent = value; span.classList.remove('tick'); span.style.removeProperty('--d'); span.style.removeProperty('--t'); if (!allowTicker) return;
      requestAnimationFrame(() => { if(this._tickKey[key]!==cacheKey||!this.isConnected)return;var overflow = span.scrollWidth - element.clientWidth; if (overflow > 4) { span.style.setProperty('--d', -overflow + 'px'); span.classList.add('tick'); } });
    }
  }


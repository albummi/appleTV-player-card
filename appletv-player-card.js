/* AppleTV Player Card - Home Assistant Lovelace */
(function () {
  'use strict';

  var VERSION = '1.8.0';
  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var DEFAULT_STATES = ['off', 'standby', 'idle'];
  var ASLEEP = { off: true, standby: true, unavailable: true, idle: true };
  var APP_LAUNCHERS = {
    'apple-tv': { label: 'Apple TV', icon: 'mdi:television-play', command: 'TV' },
    netflix: { label: 'Netflix', icon: 'mdi:movie-open', command: 'Netflix' },
    'prime-video': { label: 'Prime Video', icon: 'mdi:amazon', command: 'Prime Video' },
    'apple-music': { label: 'Apple Music', icon: 'mdi:music', command: 'Music' },
    'app-store': { label: 'App Store', icon: 'mdi:apple', command: 'App Store' },
    arcade: { label: 'Apple Arcade', icon: 'mdi:gamepad-variant', command: 'Arcade' },
    photos: { label: 'Photos', icon: 'mdi:image', command: 'Photos' }
  };
  var STUB = {
    entity: 'media_player.appletv', remote_entity: '', volume_entity: 'media_player.arc',
    volume_visibility: 'off_idle', remaining_time: true, ticker: true, mute_button: false,
    shortcuts_states: DEFAULT_STATES.slice(), app_launch_1: 'apple-tv', app_launch_2: 'netflix',
    app_launch_3: 'prime-video', app_launch_4: '', app_launch_5: '', app_launch_6: '', custom_launchers: []
  };

  // Keep the V1.3 layout and volume-slider styling unchanged.
  var CSS = [
    ':host{display:block;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}',
    'ha-card{position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:clamp(4px,1.5cqi,12px);padding:clamp(6px,3cqi,16px);overflow:hidden;background:var(--card-background-color,var(--ha-card-background,var(--secondary-background-color)))}',
    '.art{flex:1 1 0;min-width:0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.art img.cover{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:12px}',
    '.art ha-icon.logo{--mdc-icon-size:clamp(64px,35cqb,180px);color:var(--primary-color)}',
    '[hidden]{display:none!important}',
    '.txt{text-align:center;flex:0 1 auto;min-width:0;max-width:100%}.asleep .txt{display:none}',
    '.mq{width:100%;overflow:hidden;white-space:nowrap}.mq.t{height:auto;min-height:20px;font-size:clamp(14px,4cqi,26px);font-weight:600;line-height:1.25;color:var(--primary-text-color)}.mq.s{height:auto;min-height:18px;font-size:clamp(11px,3cqi,18px);line-height:1.25;color:var(--secondary-text-color)}',
    '.mi{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:top}.mi.tick{max-width:none;overflow:visible;text-overflow:clip;will-change:transform;animation:tick var(--t,10s) linear infinite alternate}@keyframes tick{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--d,0px))}}',
    '.row{position:relative;display:flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:0;max-width:100%;gap:clamp(4px,2cqi,14px)}#power{position:absolute;right:0;top:clamp(-54px,-12cqi,-34px);z-index:5}',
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
    constructor() { super(); this.attachShadow({ mode: 'open' }); this._built = false; this._dragging = false; this._busy = false; this._last = {}; this._tickKey = {}; this._timer = 0; }
    setConfig(config) { if (!config || !config.entity) throw new Error('Bitte "entity" angeben.'); this._config = Object.assign({}, config); this._build(); this._buildTiles(); this._last = {}; if (this._hass) this._update(true); }
    set hass(hass) { this._hass = hass; if (this._built) this._update(false); }
    getCardSize() { return 8; }
    connectedCallback() { if (this._built && !this._timer) this._timer = setInterval(() => this._update(true), 1000); if (this._built) this._update(true); }
    disconnectedCallback() { clearInterval(this._timer); this._timer = 0; clearTimeout(this._wakeTimer); }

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
      this._built = true;
    }

    _customLaunchers() { return Array.isArray(this._config.custom_launchers) ? this._config.custom_launchers.filter((item) => item && item.friendly_name) : []; }
    _resolveLauncher(value) {
      if (!value) return null;
      if (APP_LAUNCHERS[value]) return Object.assign({ kind: 'app' }, APP_LAUNCHERS[value]);
      var prefix = 'customlauncher ';
      if (value.indexOf(prefix) === 0) {
        var name = value.slice(prefix.length);
        var custom = this._customLaunchers().find((item) => item.friendly_name === name);
        if (custom) return Object.assign({ kind: 'custom' }, custom);
      }
      return null;
    }
    _configuredLaunchers() {
      var configured = [];
      for (var i = 1; i <= 6; i++) {
        var launcher = this._resolveLauncher(this._config['app_launch_' + i]);
        if (launcher) { launcher.slot = i; configured.push(launcher); }
      }
      // Preserve existing shortcut YAML cards without changing their button behavior.
      if (!configured.length && Array.isArray(this._config.shortcuts)) return this._config.shortcuts.filter((item) => item && item.name).map((item) => Object.assign({ kind: 'legacy' }, item));
      return configured;
    }
    _buildTiles() {
      var grid = this._grid; while (grid.firstChild) grid.removeChild(grid.firstChild);
      var launchers = this._configuredLaunchers();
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
    _call(id, service, extra) { if (this._hass && id) this._hass.callService(this._domain(id), service, Object.assign({ entity_id: id }, extra || {})); }
    _ensureRemote(done) {
      var id = this._config.remote_entity; if (!id) return done();
      var state = this._hass.states[id]; if (state && state.state !== 'off' && state.state !== 'unavailable') return done();
      this._call(id, 'turn_on'); var tries = 0;
      var poll = () => { var current = this._hass.states[id]; if ((current && current.state !== 'off' && current.state !== 'unavailable') || ++tries >= 40) done(); else this._wakeTimer = setTimeout(poll, 250); }; poll();
    }
    _wakePlayer(done) {
      var id = this._config.entity, current = this._hass.states[id];
      if (current && current.state !== 'off' && current.state !== 'standby' && current.state !== 'unavailable') return done();
      this._call(id, 'turn_on'); var tries = 0;
      var poll = () => { var state = this._hass.states[id]; if ((state && state.state !== 'off' && state.state !== 'standby' && state.state !== 'unavailable') || ++tries >= 40) this._wakeTimer = setTimeout(done, 3500); else this._wakeTimer = setTimeout(poll, 500); }; poll();
    }
    _runShortcut(launcher, tile) {
      if (this._busy || !this._hass) return;
      var id = this._config.entity;
      var run = () => {
        if (launcher.kind === 'app') {
          if (this._config.remote_entity) this._hass.callService('remote', 'send_command', { entity_id: this._config.remote_entity, command: launcher.command });
          else this._call(id, 'select_source', { source: launcher.command });
        } else if (launcher.kind === 'custom') {
          if (launcher.script) this._call(launcher.script, 'turn_on', launcher.data || {});
          else if (launcher.action) {
            var parts = String(launcher.action).split('.');
            if (parts.length === 2) this._hass.callService(parts[0], parts[1], Object.assign({}, launcher.target || {}, launcher.data || {}));
          }
        } else if (launcher.service) {
          var service = String(launcher.service).split('.');
          if (service.length === 2) this._hass.callService(service[0], service[1], Object.assign({}, launcher.service_data));
        } else if (launcher.source && launcher.media_content_id) {
          this._call(id, 'select_source', { source: launcher.source });
          this._wakeTimer = setTimeout(() => this._call(id, 'play_media', { media_content_type: launcher.media_content_type || 'music', media_content_id: launcher.media_content_id }), 5000);
        } else if (launcher.media_content_id) this._call(id, 'play_media', { media_content_type: launcher.media_content_type || 'app', media_content_id: launcher.media_content_id });
        else if (launcher.source) this._call(id, 'select_source', { source: launcher.source });
        this._busy = false; tile.classList.remove('busy');
      };
      this._busy = true; tile.classList.add('busy');
      if (launcher.kind === 'custom' && (launcher.script || launcher.action)) return run();
      this._ensureRemote(() => {
        var state = this._hass.states[id];
        if (!state || ['off', 'standby', 'unavailable'].indexOf(state.state) !== -1) this._wakePlayer(run);
        else this._wakeTimer = setTimeout(run, 1500);
      });
    }
    _onPower() { var id = this._config.entity, state = this._hass && this._hass.states[id]; this._ensureRemote(() => this._call(id, !state || ASLEEP[state.state] ? 'turn_on' : 'turn_off')); }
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
      var shortcutsMode = this._configuredLaunchers().length > 0 && shortcutStates.indexOf(rawState) !== -1 && !netflixIdle;
      this._card.classList.toggle('sc', shortcutsMode); this._grid.hidden = !shortcutsMode;
      var title = '', subtitle = '';
      if (active) { title = attributes.media_title || attributes.media_series_title || app || attributes.friendly_name || config.entity; var secondary = attributes.media_artist || attributes.media_series_title || attributes.media_album_name; if (secondary && secondary !== title) subtitle = secondary; if (app && app !== title) subtitle += (subtitle ? ' · ' : '') + app; }
      else if (rawState === 'idle') title = app || 'Leerlauf';
      else if (!asleep) { title = attributes.friendly_name || config.entity; subtitle = rawState === 'on' ? 'An' : rawState === 'buffering' ? 'Lädt' : rawState; }
      this._setText(this._title, asleep ? '' : title, rawState === 'playing' && config.ticker !== false, 'title');
      this._setText(this._sub, asleep ? '' : subtitle, rawState === 'playing' && config.ticker !== false, 'subtitle');
      var picture = active && attributes.entity_picture ? (typeof hass.hassUrl === 'function' ? hass.hassUrl(attributes.entity_picture) : attributes.entity_picture) : '';
      if (picture !== this._artUrl) { this._artUrl = picture; if (picture) this._art.src = picture; else this._art.removeAttribute('src'); }
      this._art.hidden = !picture; var lowerApp = app.toLowerCase();
      var logo = active && !picture && this._configuredLaunchers().find((item) => item.label && lowerApp.indexOf(item.label.toLowerCase()) !== -1);
      this._logo.hidden = !logo || !!picture; if (logo) this._logo.setAttribute('icon', logo.icon || 'mdi:play-circle-outline');
      var remaining = this._remainingSeconds(attributes, rawState);
      this._remaining.hidden = config.remaining_time === false || !active || !Number.isFinite(remaining) || remaining <= 0;
      if (!this._remaining.hidden) this._remaining.textContent = '−' + this._formatTime(remaining);
      var iconName = rawState === 'playing' ? 'mdi:pause' : 'mdi:play'; if (iconName !== this._ppIcon) { this._ppIcon = iconName; this._ppi.setAttribute('icon', iconName); }
      this._pp.disabled = rawState === 'unavailable' || shortcutsMode; this._power.disabled = rawState === 'unavailable'; this._power.classList.toggle('on', !asleep);
      this._mute.hidden = config.mute_button !== true || !config.volume_entity;
      this._muteIcon.setAttribute('icon', volume && volume.attributes && volume.attributes.is_volume_muted ? 'mdi:volume-mute' : 'mdi:volume-off');
      var visibility = config.volume_visibility || 'off_idle';
      this._vol.hidden = !config.volume_entity || (visibility === 'off' && asleep) || (visibility === 'off_idle' && (asleep || (rawState === 'idle' && !netflixIdle)));
      if (config.volume_entity) { var level = volume && volume.attributes && volume.attributes.volume_level, validLevel = typeof level === 'number'; this._slider.disabled = this._vm.disabled = this._vp.disabled = !validLevel; if (!this._dragging) { this._slider.value = validLevel ? Math.round(level * 100) : 0; this._lbl.textContent = validLevel ? Math.round(level * 100) + ' %' : '–'; } }
    }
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
    set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; else this._render(); }
    _render() {
      if (!this._config) return;
      if (this._form) { this._form.remove(); this._form = null; }
      var schema = SCHEMA.slice();
      schema.push({ name: 'custom_launchers', selector: { object: { multiple: true, label_field: 'friendly_name', fields: {
        friendly_name: { label: 'Name', required: true, selector: { text: {} } }, label: { label: 'Button-Text', selector: { text: {} } }, icon: { label: 'Icon', selector: { icon: {} } }, image_path: { label: 'Bild-URL', selector: { text: {} } },
        script: { label: 'Script-Entität (optional)', selector: { entity: { domain: 'script' } } }, action: { label: 'Home-Assistant-Aktion (z. B. media_player.play_media)', selector: { text: {} } }, target: { label: 'Ziel', selector: { object: {} } }, data: { label: 'Daten', selector: { object: {} } }
      } } } });
      var customs = Array.isArray(this._config.custom_launchers) ? this._config.custom_launchers.filter((item) => item && item.friendly_name) : [];
      for (var slot = 1; slot <= 6; slot++) {
        var options = APP_OPTIONS.concat(customs.map((item) => ({ value: 'customlauncher ' + item.friendly_name, label: 'Custom: ' + item.friendly_name })));
        schema.push({ name: 'app_launch_' + slot, selector: { select: { options: options } } });
      }
      var form = document.createElement('ha-form'); form.schema = schema;
      form.data = Object.assign({ ticker: true, remaining_time: true, volume_visibility: 'off_idle', mute_button: false, shortcuts_states: DEFAULT_STATES.slice() }, this._config);
      form.hass = this._hass;
      form.addEventListener('value-changed', (event) => { event.stopPropagation(); var config = Object.assign({}, this._config, event.detail.value); this._config = config; this._render(); this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: config }, bubbles: true, composed: true })); });
      this._form = form; this.appendChild(form);
    }
  }
  if (!customElements.get(TYPE)) customElements.define(TYPE, AppleTvPlayerCard);
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, AppleTvPlayerCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TYPE, name: 'Apple-TV-Player-Karte', description: 'Apple TV Player Card v' + VERSION, preview: false });
})();

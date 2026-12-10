/*
 * AppleTV Player Card
 * Single-file Lovelace card for Home Assistant
 */
(function () {
  'use strict';

  var VERSION = '1.6.0';
  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var DEFAULT_STATES = ['off', 'standby', 'idle'];
  var ASLEEP = { off: 1, standby: 1, unavailable: 1 };

  var STUB = {
    entity: 'media_player.appletv',
    remote_entity: '',
    volume_entity: 'media_player.arc',
    volume_visibility: 'off_idle',
    ticker: true,
    remaining_time: true,
    mute_button: false,
    shortcuts_states: DEFAULT_STATES.slice(),
    shortcuts: [
      { name: 'Apple TV', icon: 'mdi:television-play', source: 'Apple TV', app_id: 'com.apple.TVWatchList' },
      { name: 'Netflix', icon: 'mdi:movie-open', source: 'Netflix' },
      { name: 'SWR3', icon: 'mdi:radio', media_content_type: 'music', media_content_id: 'http://streams.swr3.de/swr3/mp3-128' }
    ]
  };

  var CSS = [
    ':host{display:block;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}',
    'ha-card{position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:clamp(4px,1.5cqi,12px);padding:clamp(6px,3cqi,16px);overflow:hidden;background:var(--card-background-color,var(--ha-card-background,var(--secondary-background-color)))}',
    '#power{position:absolute;top:8px;right:8px;z-index:10}',
    '.art{flex:1 1 0;min-width:0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.art img.cover{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:12px}',
    '.art ha-icon.logo{--mdc-icon-size:clamp(64px,35cqb,180px);color:var(--primary-color)}',
    '[hidden]{display:none!important}',
    '.txt{text-align:center;flex:0 1 auto;min-width:0;max-width:100%}',
    '.mq{width:100%;overflow:hidden;white-space:nowrap}',
    '.mq.t{min-height:20px;font-size:clamp(14px,4cqi,26px);font-weight:600;line-height:1.25;color:var(--primary-text-color)}',
    '.mq.s{min-height:18px;font-size:clamp(11px,3cqi,18px);line-height:1.25;color:var(--secondary-text-color)}',
    '.mi{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:top}',
    '.mi.tick{max-width:none;overflow:visible;text-overflow:clip;will-change:transform;animation:tick var(--t,10s) linear infinite alternate}',
    '@keyframes tick{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--d,0px))}}',
    '.row{display:flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:0;max-width:100%;gap:clamp(4px,2cqi,14px)}',
    '.btn{flex:0 1 auto;width:clamp(36px,13cqb,64px);height:clamp(36px,13cqb,64px);border-radius:50%;border:0;padding:0;margin:0;cursor:pointer;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:var(--secondary-background-color);color:var(--primary-text-color)}',
    '.btn ha-icon{--mdc-icon-size:clamp(20px,7cqb,30px);pointer-events:none}',
    '.btn.big{width:clamp(42px,17cqb,84px);height:clamp(42px,17cqb,84px);background:var(--primary-color);color:var(--text-primary-color,#fff)}',
    '.btn.big ha-icon{--mdc-icon-size:clamp(24px,9cqb,42px)}',
    '.btn.on{color:var(--primary-color)}.btn.sm{width:clamp(32px,10cqb,48px);height:clamp(32px,10cqb,48px)}',
    '.btn:active{opacity:.7}.btn[disabled]{opacity:.35;pointer-events:none}',
    '.remaining{min-width:0;white-space:nowrap;font-size:clamp(11px,3cqi,16px);color:var(--secondary-text-color)}',
    '.grid{display:grid;width:100%;height:100%;grid-auto-rows:minmax(0,1fr);align-content:stretch;gap:clamp(4px,1.8cqi,12px);overflow-y:auto}',
    '.tile{height:auto;min-height:0;border:0;margin:0;padding:clamp(4px,2cqi,8px);border-radius:16px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(3px,1.5cqb,8px);background:var(--secondary-background-color);color:var(--primary-text-color)}',
    '.tile ha-icon{--mdc-icon-size:clamp(20px,10cqb,40px)}.tile img{width:clamp(20px,10cqb,40px);height:clamp(20px,10cqb,40px);object-fit:contain}',
    '.tile span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(10px,3.5cqi,16px)}.tile.busy{opacity:.45;pointer-events:none}',
    '.sc #mute,.sc #remaining{display:none}',
    '.vol{display:flex;align-items:center;flex:0 0 auto;min-width:0;width:100%;gap:clamp(4px,1.5cqi,10px)}',
    '.vol input{flex:1 1 auto;min-width:0;width:0;height:clamp(24px,8cqb,40px);margin:0;accent-color:var(--primary-color)}',
    '.vol .lbl{flex:0 0 auto;width:clamp(32px,10cqi,48px);text-align:right;font-size:clamp(11px,3cqi,16px);color:var(--secondary-text-color)}',
    '@container (max-height:280px){.vol{gap:3px}.vol .lbl,.mq.s,.remaining{display:none}.row{gap:clamp(4px,2cqi,12px)}}'
  ].join('\n');

  class AppleTvPlayerCard extends HTMLElement {
    static getConfigElement() { return document.createElement(EDITOR); }
    static getStubConfig() { return JSON.parse(JSON.stringify(STUB)); }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._built = false;
      this._dragging = false;
      this._busy = false;
      this._last = {};
      this._tickKey = {};
      this._raf = 0;
    }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Bitte "entity" angeben (z. B. media_player.appletv).');
      this._config = Object.assign({}, config);
      this._build();
      this._buildTiles();
      this._last = {};
      this._tickKey = {};
      if (this._hass) this._update(true);
    }

    set hass(hass) { this._hass = hass; if (this._built) this._update(false); }
    getCardSize() { return 8; }

    connectedCallback() {
      if (this._built) { this._tickKey = {}; this._update(true); }
      if (typeof ResizeObserver !== 'undefined' && !this._ro) {
        var self = this;
        this._ro = new ResizeObserver(function () { self._tickKey = {}; self._scheduleMeasure(); });
        this._ro.observe(this);
      }
    }

    disconnectedCallback() {
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
      clearTimeout(this._wakeTimer);
    }

    _build() {
      if (this._built) { this._applyVolumeVisibility(); return; }
      var r = this.shadowRoot;
      r.innerHTML = '<style>' + CSS + '</style>' +
        '<ha-card id="card"><button class="btn" id="power" aria-label="Power"><ha-icon icon="mdi:power"></ha-icon></button>' +
        '<div class="art"><img class="cover" id="art" alt="" hidden><ha-icon class="logo" id="logo" hidden></ha-icon><div class="grid" id="grid" hidden></div></div>' +
        '<div class="txt"><div class="mq t" id="title"><span class="mi"></span></div><div class="mq s" id="sub"><span class="mi"></span></div></div>' +
        '<div class="row"><button class="btn sm" id="mute" aria-label="Mute"><ha-icon id="muteIcon" icon="mdi:volume-off"></ha-icon></button>' +
        '<button class="btn big" id="pp" aria-label="Play/Pause"><ha-icon id="ppi" icon="mdi:play"></ha-icon></button><span class="remaining" id="remaining" hidden></span></div>' +
        '<div class="vol" id="vol"><button class="btn sm" id="vm" aria-label="Leiser"><ha-icon icon="mdi:volume-minus"></ha-icon></button><input id="slider" type="range" min="0" max="100" step="1"><button class="btn sm" id="vp" aria-label="Lauter"><ha-icon icon="mdi:volume-plus"></ha-icon></button><span class="lbl" id="lbl">–</span></div></ha-card>';

      var q = function (id) { return r.getElementById(id); };
      this._card = q('card'); this._art = q('art'); this._logo = q('logo'); this._grid = q('grid');
      this._title = q('title'); this._sub = q('sub'); this._power = q('power'); this._pp = q('pp'); this._ppi = q('ppi');
      this._mute = q('mute'); this._muteIcon = q('muteIcon'); this._remaining = q('remaining');
      this._volBox = q('vol'); this._slider = q('slider'); this._lbl = q('lbl'); this._vm = q('vm'); this._vp = q('vp');

      var self = this;
      this._power.onclick = function () { self._onPower(); };
      this._pp.onclick = function () { self._call(self._config.entity, 'media_play_pause'); };
      this._mute.onclick = function () { self._toggleMute(); };
      this._vm.onclick = function () { self._nudge(-0.03); };
      this._vp.onclick = function () { self._nudge(0.03); };
      this._slider.oninput = function () { self._dragging = true; self._lbl.textContent = self._slider.value + ' %'; };
      this._slider.onchange = function () { self._dragging = false; self._setVolume(Number(self._slider.value) / 100); };
      this._built = true;
    }

    _shortcuts() { var list = this._config.shortcuts; return Array.isArray(list) ? list.filter(function (s) { return s && s.name; }) : []; }

    _buildTiles() {
      var list = this._shortcuts(), g = this._grid;
      while (g.firstChild) g.removeChild(g.firstChild);
      var cols = Number(this._config.shortcut_columns) || (list.length <= 4 ? 2 : 3);
      g.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
      var self = this;
      list.forEach(function (sc) {
        var b = document.createElement('button'); b.className = 'tile'; b.setAttribute('aria-label', sc.name);
        if (sc.image) { var im = document.createElement('img'); im.src = sc.image; im.alt = ''; b.appendChild(im); }
        else { var ic = document.createElement('ha-icon'); ic.setAttribute('icon', sc.icon || 'mdi:play-circle-outline'); b.appendChild(ic); }
        var t = document.createElement('span'); t.textContent = sc.name; b.appendChild(t);
        b.onclick = function () { self._runShortcut(sc, b); };
        g.appendChild(b);
      });
    }

    _domain(id) { return String(id || '').split('.')[0]; }
    _call(id, service, data) { if (this._hass && id) this._hass.callService(this._domain(id), service, Object.assign({ entity_id: id }, data || {})); }

    _ensureRemote(done) {
      var id = this._config.remote_entity, s = id && this._hass && this._hass.states[id];
      if (!id || (s && s.state !== 'off' && s.state !== 'unavailable')) { done(); return; }
      this._call(id, 'turn_on');
      var self = this, n = 0;
      function poll() { var x = self._hass && self._hass.states[id]; if ((x && x.state !== 'off' && x.state !== 'unavailable') || ++n >= 40) done(); else self._wakeTimer = setTimeout(poll, 250); }
      poll();
    }

    _wakePlayer(done) {
      var id = this._config.entity, s = this._hass && this._hass.states[id];
      if (s && !ASLEEP[s.state]) { done(); return; }
      this._call(id, 'turn_on');
      var self = this, n = 0;
      function poll() { var x = self._hass && self._hass.states[id]; if ((x && !ASLEEP[x.state]) || ++n >= 40) self._wakeTimer = setTimeout(done, 2500); else self._wakeTimer = setTimeout(poll, 500); }
      poll();
    }

    _runShortcut(sc, tile) {
      if (this._busy || !this._hass) return;
      var self = this, id = this._config.entity;
      this._busy = true; tile.classList.add('busy');
      function done() {
        var source = sc.app_id || sc.source;
        if (source) self._call(id, 'select_source', { source: source });
        if (sc.media_content_id) self._wakeTimer = setTimeout(function () { self._call(id, 'play_media', { media_content_type: sc.media_content_type || 'music', media_content_id: sc.media_content_id }); }, source ? 4500 : 0);
        self._busy = false; tile.classList.remove('busy');
      }
      this._ensureRemote(function () { var s = self._hass.states[id]; if (!s || ASLEEP[s.state]) self._wakePlayer(done); else self._wakeTimer = setTimeout(done, 1200); });
    }

    _onPower() { var self = this, id = this._config.entity, s = this._hass && this._hass.states[id], service = !s || ASLEEP[s.state] ? 'turn_on' : 'turn_off'; this._ensureRemote(function () { self._call(id, service); }); }
    _setVolume(level) { level = Math.max(0, Math.min(1, level)); this._call(this._config.volume_entity, 'volume_set', { volume_level: level }); }
    _nudge(delta) { var next = Math.max(0, Math.min(1, Number(this._slider.value) / 100 + delta)); this._slider.value = Math.round(next * 100); this._setVolume(next); }
    _toggleMute() { var id = this._config.volume_entity, s = id && this._hass.states[id], muted = !!(s && s.attributes.is_volume_muted); this._call(id, 'volume_mute', { is_volume_muted: !muted }); }

    _parseTime(v) { if (typeof v === 'number' && isFinite(v)) return v; if (typeof v !== 'string') return NaN; var p = v.split(':').map(Number); if (p.some(function (x) { return !isFinite(x); })) return NaN; return p.reduce(function (n, x) { return n * 60 + x; }, 0); }
    _remaining(a) { var d = this._parseTime(a.media_duration != null ? a.media_duration : a.duration), p = this._parseTime(a.media_position != null ? a.media_position : a.position); if (!isFinite(d) || d <= 0) return NaN; if (!isFinite(p)) p = 0; if (a.media_position_updated_at) { var e = (Date.now() - Date.parse(a.media_position_updated_at)) / 1000; if (isFinite(e) && e > 0) p += e; } return d - p; }
    _appName(a) { var values = [a.app_name, a.app_id, a.source]; for (var i = 0; i < values.length; i++) if (values[i] && String(values[i]).trim()) return String(values[i]).trim(); return ''; }

    _applyVolumeVisibility() {
      if (!this._volBox) return;
      var c = this._config || {}, st = this._hass && this._hass.states[c.entity] ? this._hass.states[c.entity].state : '';
      if (!c.volume_entity) { this._volBox.hidden = true; return; }
      var mode = c.volume_visibility || 'off_idle';
      this._volBox.hidden = mode === 'always' ? false : mode === 'off' ? !!ASLEEP[st] : (!!ASLEEP[st] || st === 'idle');
    }

    _update(force) {
      var h = this._hass, c = this._config;
      if (!h || !c) return;
      var s = h.states[c.entity], v = c.volume_entity ? h.states[c.volume_entity] : null;
      if (!force && s === this._last.s && v === this._last.v) return;
      this._last = { s: s, v: v };
      var st = s ? s.state : 'unavailable', a = s ? s.attributes : {}, app = this._appName(a);
      var hasSession = !!(app || a.media_title || a.media_duration || a.duration);
      var active = st === 'playing' || st === 'paused' || (st === 'idle' && hasSession);
      var asleep = !!ASLEEP[st] && !active;

      var states = Array.isArray(c.shortcuts_states) ? c.shortcuts_states : DEFAULT_STATES;
      var scMode = this._shortcuts().length > 0 && states.indexOf(st) !== -1 && !(st === 'idle' && hasSession);
      this._card.classList.toggle('sc', scMode); this._grid.hidden = !scMode;

      var title = '', sub = '';
      if (active) {
        title = a.media_title || a.media_series_title || app || a.friendly_name || c.entity;
        var extra = a.media_artist || a.media_series_title;
        if (extra && extra !== title) sub = extra;
        if (app && app !== title) sub += (sub ? ' · ' : '') + app;
      } else if (st === 'idle') title = app || 'Leerlauf';
      else if (!asleep) title = st === 'on' ? 'An' : st === 'buffering' ? 'Lädt' : st;

      this._setText(this._title, asleep ? '' : title, st === 'playing' && c.ticker !== false, 'title');
      this._setText(this._sub, asleep ? '' : sub, false, 'sub');

      var url = active && a.entity_picture ? (typeof h.hassUrl === 'function' ? h.hassUrl(a.entity_picture) : a.entity_picture) : '';
      var logo = null;
      if (active && !url) { var low = app.toLowerCase(); logo = this._shortcuts().filter(function (x) { var n = String(x.name || '').toLowerCase(), src = String(x.source || '').toLowerCase(); return low && (low.indexOf(n) >= 0 || low.indexOf(src) >= 0); })[0] || null; }
      if (url !== this._artUrl) { this._artUrl = url; if (url) this._art.src = url; else this._art.removeAttribute('src'); }
      this._art.hidden = !url; this._logo.hidden = !logo || !!url;
      if (logo) this._logo.setAttribute('icon', logo.icon || 'mdi:play-circle-outline');

      var remaining = this._remaining(a);
      this._remaining.hidden = c.remaining_time === false || !active || !isFinite(remaining) || remaining <= 0;
      if (!this._remaining.hidden) this._remaining.textContent = '−' + Math.floor(remaining / 60) + ':' + ('0' + Math.floor(remaining % 60)).slice(-2);

      var icon = st === 'playing' ? 'mdi:pause' : 'mdi:play';
      this._ppi.setAttribute('icon', icon);
      this._pp.disabled = st === 'unavailable' || scMode;
      this._power.disabled = false;
      this._power.classList.toggle('on', !asleep);
      this._mute.hidden = c.mute_button !== true || !c.volume_entity;
      if (v) this._muteIcon.setAttribute('icon', v.attributes.is_volume_muted ? 'mdi:volume-mute' : 'mdi:volume-off');
      this._applyVolumeVisibility();

      if (c.volume_entity) {
        var lv = v && v.attributes.volume_level, ok = typeof lv === 'number';
        this._slider.disabled = !ok; this._vm.disabled = !ok; this._vp.disabled = !ok;
        if (!this._dragging) { this._slider.value = ok ? Math.round(lv * 100) : 0; this._lbl.textContent = ok ? Math.round(lv * 100) + ' %' : '–'; }
      }
    }

    _setText(box, text, allow, key) {
      var span = box.firstChild; text = text || '\u00A0';
      var k = text + '|' + (allow ? 1 : 0);
      if (this._tickKey[key] === k) return;
      this._tickKey[key] = k; span.textContent = text; span.classList.remove('tick'); box._allow = allow;
      this._scheduleMeasure();
    }

    _scheduleMeasure() {
      if (this._raf) return;
      var self = this;
      this._raf = requestAnimationFrame(function () { self._raf = 0; self._measure(self._title); self._measure(self._sub); });
    }

    _measure(box) {
      var span = box && box.firstChild; if (!span || !box._allow) return;
      var over = span.scrollWidth - box.clientWidth;
      if (over > 4) { span.style.setProperty('--d', -over + 'px'); span.style.setProperty('--t', Math.max(6, over / 35 + 3) + 's'); span.classList.add('tick'); }
    }
  }

  var SCHEMA = [
    { name: 'entity', required: true, selector: { entity: { domain: 'media_player' } } },
    { name: 'remote_entity', selector: { entity: { domain: 'remote' } } },
    { name: 'volume_entity', selector: { entity: { domain: 'media_player' } } },
    { name: 'volume_visibility', selector: { select: { options: [{ value: 'off', label: 'Bei TV aus ausblenden' }, { value: 'off_idle', label: 'Bei TV aus oder Leerlauf ausblenden' }, { value: 'always', label: 'Immer sichtbar' }] } } },
    { name: 'ticker', selector: { boolean: {} } },
    { name: 'remaining_time', selector: { boolean: {} } },
    { name: 'mute_button', selector: { boolean: {} } },
    { name: 'shortcuts_states', selector: { select: { multiple: true, mode: 'list', options: [{ value: 'off', label: 'Aus' }, { value: 'standby', label: 'Standby' }, { value: 'idle', label: 'Leerlauf' }] } } },
    { name: 'shortcuts', selector: { object: { multiple: true, label_field: 'name', fields: {
      name: { label: 'Name', required: true, selector: { text: {} } }, icon: { label: 'Icon', selector: { icon: {} } }, image: { label: 'Bild-URL', selector: { text: {} } },
      source: { label: 'Quelle', selector: { text: {} } }, app_id: { label: 'App-ID (optional)', selector: { text: {} } },
      media_content_type: { label: 'Medientyp', selector: { text: {} } }, media_content_id: { label: 'Medien-ID / URL', selector: { text: {} } },
      service: { label: 'Service', selector: { text: {} } }, service_data: { label: 'Service-Daten', selector: { object: {} } }
    } } } }
  ];

  class AppleTvPlayerCardEditor extends HTMLElement {
    setConfig(config) { this._config = Object.assign({}, config); this._render(); }
    set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; else this._render(); }
    _render() {
      if (!this._config) return;
      if (!this._form) {
        var self = this, f = document.createElement('ha-form'); f.schema = SCHEMA;
        f.computeLabel = function (s) { return ({ entity: 'Apple-TV-Player', remote_entity: 'Remote-Entität', volume_entity: 'Lautstärke-Entität', volume_visibility: 'Sichtbarkeit Lautstärke', ticker: 'Laufschrift', remaining_time: 'Restlaufzeit anzeigen', mute_button: 'Mute-Button anzeigen', shortcuts_states: 'Shortcuts bei Zustand', shortcuts: 'Shortcuts' })[s.name] || s.name; };
        f.addEventListener('value-changed', function (e) { e.stopPropagation(); var c = Object.assign({}, self._config, e.detail.value); self._config = c; self.dispatchEvent(new CustomEvent('config-changed', { detail: { config: c }, bubbles: true, composed: true })); });
        this._form = f; this.appendChild(f);
      }
      this._form.hass = this._hass;
      this._form.data = Object.assign({ ticker: true, remaining_time: true, volume_visibility: 'off_idle', shortcuts_states: DEFAULT_STATES.slice() }, this._config);
    }
  }

  if (!customElements.get(TYPE)) customElements.define(TYPE, AppleTvPlayerCard);
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, AppleTvPlayerCardEditor);

  window.customCards = window.customCards || [];
  window.customCards.push({ type: TYPE, name: 'Apple-TV-Player-Karte', description: 'Apple-TV-Player-Karte v' + VERSION, preview: false });
})();

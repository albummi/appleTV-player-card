/*
 * AppleTV Player Card
 * Single-file Lovelace card for Home Assistant
 */
(function () {
  'use strict';

  var VERSION = '1.2.0';
  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var DEFAULT_STATES = ['off', 'standby', 'idle'];
  var ASLEEP = { off: 1, standby: 1, unavailable: 1 };

  var STUB = {
    entity: 'media_player.appletv',
    volume_entity: 'media_player.arc',
    ticker: true,
    shortcuts_states: DEFAULT_STATES.slice(),
    shortcuts: [
      { name: 'Apple TV', icon: 'mdi:television-play', source: 'Apple TV' },
      { name: 'Netflix', icon: 'mdi:movie-open', source: 'Netflix' },
      { name: 'Radio', icon: 'mdi:radio', media_content_type: 'music', media_content_id: 'http://example.com/stream.mp3' }
    ]
  };

  var CSS = [
    ':host{display:block;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}',
    'ha-card{width:100%;height:100%;min-width:0;min-height:0;max-height:100%;box-sizing:border-box;display:flex;flex-direction:column;',
    '  gap:clamp(4px,1.5cqi,12px);padding:clamp(6px,3cqi,16px);overflow:hidden}',
    '.art{flex:1 1 0;min-width:0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.art img.cover{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:12px}',
    '[hidden]{display:none!important}',
    '.txt{text-align:center;flex:0 1 auto;min-width:0;max-width:100%}',
    '.mq{width:100%;overflow:hidden;white-space:nowrap}',
    '.mq.t{height:auto;min-height:20px;font-size:clamp(14px,4cqi,26px);font-weight:600;line-height:1.25;color:var(--primary-text-color)}',
    '.mq.s{height:auto;min-height:18px;font-size:clamp(11px,3cqi,18px);line-height:1.25;color:var(--secondary-text-color)}',
    '.mi{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:top}',
    '.mi.tick{max-width:none;overflow:visible;text-overflow:clip;will-change:transform;animation:tick var(--t,10s) linear infinite alternate}',
    '@keyframes tick{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--d,0px))}}',
    '.row{display:flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:0;max-width:100%;gap:clamp(4px,3cqi,24px)}',
    '.btn{flex:0 1 auto;width:clamp(36px,13cqb,64px);height:clamp(36px,13cqb,64px);border-radius:50%;border:0;padding:0;margin:0;cursor:pointer;',
    '  display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:var(--secondary-background-color);color:var(--primary-text-color);',
    '  -webkit-tap-highlight-color:transparent}',
    '.btn ha-icon{--mdc-icon-size:clamp(20px,7cqb,30px);pointer-events:none}',
    '.btn.big{width:clamp(42px,17cqb,84px);height:clamp(42px,17cqb,84px);background:var(--primary-color);color:var(--text-primary-color,#fff)}',
    '.btn.big ha-icon{--mdc-icon-size:clamp(24px,9cqb,42px)}',
    '.btn.on{color:var(--primary-color)}',
    '.btn.sm{width:clamp(32px,10cqb,48px);height:clamp(32px,10cqb,48px)}',
    '.btn.spacer{visibility:hidden}',
    '.btn:active{opacity:.7}',
    '.btn[disabled]{opacity:.35;pointer-events:none}',
    '.grid{display:grid;width:100%;height:100%;min-height:0;max-height:100%;grid-auto-rows:minmax(0,1fr);align-content:stretch;',
    '  gap:clamp(4px,1.8cqi,12px);overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.tile{height:auto;min-width:0;min-height:0;border:0;margin:0;padding:clamp(4px,2cqi,8px);border-radius:16px;cursor:pointer;',
    '  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(3px,1.5cqb,8px);',
    '  background:var(--secondary-background-color);color:var(--primary-text-color);-webkit-tap-highlight-color:transparent}',
    '.tile ha-icon{--mdc-icon-size:clamp(20px,10cqb,40px);pointer-events:none}',
    '.tile img{width:clamp(20px,10cqb,40px);height:clamp(20px,10cqb,40px);object-fit:contain;pointer-events:none}',
    '.tile span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(10px,3.5cqi,16px);line-height:1.2}',
    '.tile:active{opacity:.7}',
    '.tile.busy{opacity:.45;pointer-events:none}',
    '.sc #pp,.sc .spacer,.sc #sub{display:none}',
    '.vol{display:flex;align-items:center;flex:0 0 auto;min-width:0;width:100%;gap:clamp(4px,1.5cqi,10px)}',
    '.vol input{flex:1 1 auto;min-width:0;width:0;height:clamp(24px,8cqb,40px);margin:0;accent-color:var(--primary-color)}',
    '.vol .lbl{flex:0 0 auto;width:clamp(32px,10cqi,48px);text-align:right;font-size:clamp(11px,3cqi,16px);color:var(--secondary-text-color)}',
    '@container (max-height:280px){.vol{gap:3px}.vol .lbl{display:none}.mq.s{display:none}.row{gap:clamp(4px,2cqi,12px)}}'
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
        '<ha-card id="card">' +
          '<div class="art"><img class="cover" id="art" alt="" decoding="async" hidden><div class="grid" id="grid" hidden></div></div>' +
          '<div class="txt"><div class="mq t" id="title"><span class="mi"></span></div><div class="mq s" id="sub"><span class="mi"></span></div></div>' +
          '<div class="row"><button class="btn" id="power" aria-label="Power"><ha-icon icon="mdi:power"></ha-icon></button>' +
          '<button class="btn big" id="pp" aria-label="Play/Pause"><ha-icon id="ppi" icon="mdi:play"></ha-icon></button>' +
          '<button class="btn spacer" tabindex="-1" aria-hidden="true"></button></div>' +
          '<div class="vol" id="vol"><button class="btn sm" id="vm" aria-label="Leiser"><ha-icon icon="mdi:volume-minus"></ha-icon></button>' +
          '<input id="slider" type="range" min="0" max="100" step="1" value="0"><button class="btn sm" id="vp" aria-label="Lauter"><ha-icon icon="mdi:volume-plus"></ha-icon></button>' +
          '<span class="lbl" id="lbl">–</span></div>' +
        '</ha-card>';

      var q = function (id) { return r.getElementById(id); };
      this._card = q('card'); this._art = q('art'); this._grid = q('grid');
      this._title = q('title'); this._sub = q('sub');
      this._power = q('power'); this._pp = q('pp'); this._ppi = q('ppi');
      this._volBox = q('vol'); this._slider = q('slider'); this._lbl = q('lbl');
      this._vm = q('vm'); this._vp = q('vp');

      var self = this;
      this._power.addEventListener('click', function () { self._onPower(); });
      this._pp.addEventListener('click', function () { self._call(self._config.entity, 'media_play_pause'); });
      this._vm.addEventListener('click', function () { self._nudge(-0.03); });
      this._vp.addEventListener('click', function () { self._nudge(0.03); });
      this._slider.addEventListener('input', function () { self._dragging = true; self._lbl.textContent = self._slider.value + ' %'; });
      this._slider.addEventListener('change', function () { self._dragging = false; self._setVolume(Number(self._slider.value) / 100); });

      this._built = true;
      this._applyVolumeVisibility();
    }

    _applyVolumeVisibility() { if (this._volBox) this._volBox.hidden = !this._config.volume_entity; }

    _shortcuts() {
      var list = this._config.shortcuts;
      return Array.isArray(list) ? list.filter(function (s) { return s && s.name; }) : [];
    }

    _buildTiles() {
      var list = this._shortcuts();
      var g = this._grid;
      while (g.firstChild) g.removeChild(g.firstChild);
      var cols = Number(this._config.shortcut_columns) || (list.length <= 4 ? 2 : 3);
      g.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
      var self = this;
      list.forEach(function (sc) {
        var b = document.createElement('button');
        b.className = 'tile'; b.setAttribute('aria-label', sc.name);
        if (sc.image) { var im = document.createElement('img'); im.src = sc.image; im.alt = ''; b.appendChild(im); }
        else { var ic = document.createElement('ha-icon'); ic.setAttribute('icon', sc.icon || 'mdi:play-circle-outline'); b.appendChild(ic); }
        if (sc.color) b.style.color = sc.color;
        var t = document.createElement('span'); t.textContent = sc.name; b.appendChild(t);
        b.addEventListener('click', function () { self._runShortcut(sc, b); });
        g.appendChild(b);
      });
    }

    _runShortcut(sc, tile) {
      if (this._busy || !this._hass) return;
      var self = this, ent = this._config.entity;
      var run = function () {
        if (sc.service) { var p = String(sc.service).split('.'); if (p.length === 2) self._hass.callService(p[0], p[1], Object.assign({}, sc.service_data)); }
        else if (sc.source) self._call(ent, 'select_source', { source: sc.source });
        else if (sc.media_content_id) self._call(ent, 'play_media', { media_content_type: sc.media_content_type || 'music', media_content_id: sc.media_content_id });
        self._busy = false; tile.classList.remove('busy');
      };
      this._busy = true; tile.classList.add('busy');
      var s = this._hass.states[ent];
      var needsWake = !sc.service && (!s || ASLEEP[s.state]);
      if (!needsWake) { run(); return; }
      this._call(ent, 'turn_on');
      var tries = 0;
      var poll = function () {
        var cur = self._hass && self._hass.states[ent]; tries++;
        if (cur && !ASLEEP[cur.state]) self._wakeTimer = setTimeout(run, 1500);
        else if (tries >= 40) run();
        else self._wakeTimer = setTimeout(poll, 500);
      };
      poll();
    }

    _call(entityId, service, extra) {
      if (!this._hass || !entityId) return;
      this._hass.callService('media_player', service, Object.assign({ entity_id: entityId }, extra || {}));
    }

    _onPower() {
      var s = this._hass && this._hass.states[this._config.entity];
      var st = s ? s.state : 'off';
      this._call(this._config.entity, ASLEEP[st] ? 'turn_on' : 'turn_off');
    }

    _setVolume(level) {
      level = Math.max(0, Math.min(1, level));
      this._call(this._config.volume_entity, 'volume_set', { volume_level: Math.round(level * 100) / 100 });
    }

    _nudge(delta) {
      var next = Math.max(0, Math.min(1, Number(this._slider.value) / 100 + delta));
      this._slider.value = Math.round(next * 100); this._lbl.textContent = this._slider.value + ' %';
      this._setVolume(next);
    }

    _update(force) {
      var h = this._hass, c = this._config;
      if (!h || !c) return;
      var s = h.states[c.entity]; var v = c.volume_entity ? h.states[c.volume_entity] : undefined;
      if (!force && s === this._last.s && v === this._last.v) return;
      this._last = { s: s, v: v };
      var st = s ? s.state : 'unavailable'; var a = s ? s.attributes : {};
      var active = st === 'playing' || st === 'paused'; var name = a.friendly_name || c.entity;
      var states = Array.isArray(c.shortcuts_states) ? c.shortcuts_states : DEFAULT_STATES;
      var scMode = this._shortcuts().length > 0 && states.indexOf(st) !== -1;
      this._card.classList.toggle('sc', scMode); this._grid.hidden = !scMode;

      var title, sub;
      if (active) {
        title = a.media_title || a.app_name || name;
        var parts = []; var who = a.media_artist || a.media_series_title || a.media_album_name;
        if (who) parts.push(who); if (a.app_name && a.app_name !== title) parts.push(a.app_name);
        sub = parts.join(' · ');
      } else { title = name; sub = ({ off:'Aus',standby:'Standby',idle:'Leerlauf',unavailable:'Nicht verfügbar',unknown:'Unbekannt',on:'An',playing:'Wiedergabe',paused:'Pausiert',buffering:'Lädt' })[st] || st; }
      var allowTick = st === 'playing' && c.ticker !== false;
      this._setText(this._title, title, allowTick, 'title');
      this._setText(this._sub, sub, allowTick, 'sub');

      var url = '';
      if (active && a.entity_picture) url = typeof h.hassUrl === 'function' ? h.hassUrl(a.entity_picture) : a.entity_picture;
      if (url !== this._artUrl) { this._artUrl = url; if (url) this._art.src = url; else this._art.removeAttribute('src'); }
      this._art.hidden = !url;

      var icon = st === 'playing' ? 'mdi:pause' : 'mdi:play';
      if (icon !== this._ppIcon) { this._ppIcon = icon; this._ppi.setAttribute('icon', icon); }
      var unavailable = st === 'unavailable';
      this._pp.disabled = unavailable; this._power.disabled = unavailable;
      this._power.classList.toggle('on', !ASLEEP[st]);

      if (c.volume_entity) {
        var lvl = v ? v.attributes.volume_level : undefined; var ok = typeof lvl === 'number';
        this._slider.disabled = !ok; this._vm.disabled = !ok; this._vp.disabled = !ok;
        if (!this._dragging) { var pct = ok ? Math.round(lvl * 100) : 0; this._slider.value = pct; this._lbl.textContent = ok ? pct + ' %' : '–'; }
      }
    }

    _setText(mq, text, allow, key) {
      var mi = mq.firstChild; text = text || '\u00A0';
      var k = text + '|' + (allow ? 1 : 0);
      if (this._tickKey[key] === k) return;
      this._tickKey[key] = k;
      if (mi.textContent !== text) mi.textContent = text;
      mi.classList.remove('tick'); mi.style.removeProperty('--d'); mi.style.removeProperty('--t');
      mq._allow = allow; this._scheduleMeasure();
    }

    _scheduleMeasure() {
      if (this._raf) return;
      var self = this;
      this._raf = requestAnimationFrame(function () { self._raf = 0; self._measure(self._title); self._measure(self._sub); });
    }

    _measure(mq) {
      if (!mq) return;
      var mi = mq.firstChild; mi.classList.remove('tick');
      if (!mq._allow) return;
      var box = mq.clientWidth; if (!box) return;
      var over = mi.scrollWidth - box; if (over <= 4) return;
      var secs = Math.max(6, over / 35 + 3);
      mi.style.setProperty('--d', (-over) + 'px'); mi.style.setProperty('--t', secs.toFixed(1) + 's'); mi.classList.add('tick');
    }
  }

  var SCHEMA = [
    { name:'entity', required:true, selector:{ entity:{ domain:'media_player' } } },
    { name:'volume_entity', selector:{ entity:{ domain:'media_player' } } },
    { name:'ticker', selector:{ boolean:{} } },
    { name:'shortcuts_states', selector:{ select:{ multiple:true, mode:'list', options:[
      { value:'off', label:'Aus' }, { value:'standby', label:'Standby' }, { value:'idle', label:'Leerlauf (Startbildschirm)' }
    ] } } },
    { name:'shortcuts', selector:{ object:{ multiple:true, label_field:'name', fields:{
      name:{ label:'Name', required:true, selector:{ text:{} } }, icon:{ label:'Icon', selector:{ icon:{} } }, image:{ label:'Bild-URL', selector:{ text:{} } },
      source:{ label:'App / Quelle', selector:{ text:{} } }, media_content_type:{ label:'Medientyp', selector:{ text:{} } }, media_content_id:{ label:'Medien-ID / URL', selector:{ text:{} } },
      service:{ label:'Eigener Service', selector:{ text:{} } }, service_data:{ label:'Service-Daten', selector:{ object:{} } }
    } } } }
  ];

  class AppleTvPlayerCardEditor extends HTMLElement {
    setConfig(config) { this._config = Object.assign({}, config); this._render(); }
    set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; else this._render(); }
    _render() {
      if (!this._config) return;
      if (!this._form) {
        var self = this; var f = document.createElement('ha-form');
        f.schema = SCHEMA;
        f.computeLabel = function (s) { return ({ entity:'Player', volume_entity:'Lautstärke-Entität', ticker:'Laufschrift', shortcuts_states:'Shortcuts anzeigen bei Zustand', shortcuts:'Shortcuts' })[s.name] || s.name; };
        f.computeHelper = function (s) { return ({ volume_entity:'Leer lassen blendet die Lautstärkeleiste aus.', ticker:'Nur während der Wiedergabe.', shortcuts_states:'Standard: Aus, Standby und Leerlauf.' })[s.name] || ''; };
        f.addEventListener('value-changed', function (ev) {
          ev.stopPropagation(); var cfg = Object.assign({}, self._config, ev.detail.value);
          if (!cfg.volume_entity) delete cfg.volume_entity;
          if (!cfg.shortcuts || !cfg.shortcuts.length) delete cfg.shortcuts;
          self._config = cfg;
          self.dispatchEvent(new CustomEvent('config-changed', { detail:{ config:cfg }, bubbles:true, composed:true }));
        });
        this._form = f; this.appendChild(f);
      }
      this._form.hass = this._hass;
      this._form.data = Object.assign({ ticker:true, shortcuts_states:DEFAULT_STATES.slice() }, this._config);
    }
  }

  if (!customElements.get(TYPE)) customElements.define(TYPE, AppleTvPlayerCard);
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, AppleTvPlayerCardEditor);

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: TYPE,
    name: 'Apple-TV-Player-Karte',
    description: 'Responsive Apple-TV-Player-Karte mit Artwork, Ticker, Lautstärke und Shortcuts (v' + VERSION + ').',
    preview: false
  });
})();

(function () {
  'use strict';

  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var STYLE_ID = 'appletv-shortcuts-style';

  function parseServiceData(value) {
    if (!value) return {};
    if (typeof value === 'object') return value;
    try { return JSON.parse(value); } catch (e) { return {}; }
  }

  function triggerShortcut(card, shortcut) {
    var entityId = card._config && card._config.entity;
    if (!entityId || !card._hass) return;

    if (shortcut.service) {
      var parts = String(shortcut.service).split('.', 2);
      if (parts.length === 2) {
        card._hass.callService(parts[0], parts[1], Object.assign(
          { entity_id: entityId }, parseServiceData(shortcut.service_data)
        ));
      }
      return;
    }

    if (shortcut.source) {
      card._hass.callService('media_player', 'select_source', {
        entity_id: entityId,
        source: shortcut.source
      });
      return;
    }

    if (shortcut.media_content_id) {
      card._hass.callService('media_player', 'play_media', {
        entity_id: entityId,
        media_content_id: shortcut.media_content_id,
        media_content_type: shortcut.media_content_type || 'music'
      });
    }
  }

  function addShortcutStyles(root) {
    if (root.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = '.shortcut-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;flex:0 0 auto}' +
      '.shortcut-btn{display:flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:6px 10px;' +
      'background:var(--secondary-background-color);color:var(--primary-text-color);cursor:pointer}' +
      '.shortcut-btn img{width:24px;height:24px;object-fit:contain}' +
      '.shortcut-btn ha-icon{--mdc-icon-size:24px}';
    root.appendChild(style);
  }

  function updateShortcuts(card) {
    var root = card.shadowRoot;
    if (!root || !card._config) return;
    var row = root.getElementById('appletv-shortcut-row');
    if (!row) {
      row = document.createElement('div');
      row.id = 'appletv-shortcut-row';
      row.className = 'shortcut-row';
      var vol = root.getElementById('vol');
      if (vol) vol.insertAdjacentElement('beforebegin', row);
      else {
        var haCard = root.querySelector('ha-card');
        if (haCard) haCard.appendChild(row);
      }
      addShortcutStyles(root);
    }

    var cfg = card._config;
    var state = card._hass && card._hass.states[cfg.entity];
    var stateName = state ? state.state : 'unavailable';
    var visibleStates = cfg.shortcuts_states;
    var allowed = !Array.isArray(visibleStates) || visibleStates.length === 0 || visibleStates.indexOf(stateName) !== -1;
    var shortcuts = Array.isArray(cfg.shortcuts) ? cfg.shortcuts : [];
    row.replaceChildren();
    row.hidden = !allowed || shortcuts.length === 0;

    shortcuts.forEach(function (item) {
      if (!item || !item.name) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'shortcut-btn';
      if (item.color) button.style.color = item.color;
      if (item.image) {
        var image = document.createElement('img');
        image.src = item.image;
        image.alt = '';
        button.appendChild(image);
      } else if (item.icon) {
        var icon = document.createElement('ha-icon');
        icon.setAttribute('icon', item.icon);
        button.appendChild(icon);
      }
      var label = document.createElement('span');
      label.textContent = item.name;
      button.appendChild(label);
      button.addEventListener('click', function () { triggerShortcut(card, item); });
      row.appendChild(button);
    });
  }

  function installCardExtension() {
    var Card = customElements.get(TYPE);
    if (!Card || Card.prototype._shortcutsExtended) return;
    Card.prototype._shortcutsExtended = true;
    var originalBuild = Card.prototype._build;
    Card.prototype._build = function () {
      originalBuild.apply(this, arguments);
      updateShortcuts(this);
    };
    var originalUpdate = Card.prototype._update;
    Card.prototype._update = function () {
      var result = originalUpdate.apply(this, arguments);
      updateShortcuts(this);
      return result;
    };
  }

  function parseShortcutText(value) {
    if (!value.trim()) return [];
    var parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) throw new Error('Die Shortcut-Konfiguration muss ein JSON-Array sein.');
    return parsed;
  }

  function installEditorExtension() {
    var Editor = customElements.get(EDITOR);
    if (!Editor || Editor.prototype._shortcutsEditorExtended) return;
    Editor.prototype._shortcutsEditorExtended = true;
    var originalRender = Editor.prototype._render;
    Editor.prototype._render = function () {
      originalRender.apply(this, arguments);
      if (!this._config || this._extraOptions) return;
      var wrap = document.createElement('div');
      wrap.style.cssText = 'display:block;margin:16px 0';

      var statesLabel = document.createElement('label');
      statesLabel.textContent = 'Shortcut-Anzeige bei Zuständen (kommagetrennt; leer = immer)';
      statesLabel.style.cssText = 'display:block;margin:8px 0 4px;font-weight:500';
      var statesInput = document.createElement('input');
      statesInput.type = 'text';
      statesInput.style.cssText = 'box-sizing:border-box;width:100%;padding:8px';
      statesInput.value = Array.isArray(this._config.shortcuts_states) ? this._config.shortcuts_states.join(', ') : '';
      statesInput.addEventListener('change', function () {
        var next = Object.assign({}, this._config);
        var states = statesInput.value.split(',').map(function (value) { return value.trim(); }).filter(Boolean);
        if (states.length) next.shortcuts_states = states;
        else delete next.shortcuts_states;
        this._emitExtraConfig(next);
      }.bind(this));
      wrap.append(statesLabel, statesInput);

      var shortcutsLabel = document.createElement('label');
      shortcutsLabel.textContent = 'Shortcuts (JSON-Array)';
      shortcutsLabel.style.cssText = 'display:block;margin:12px 0 4px;font-weight:500';
      var help = document.createElement('div');
      help.textContent = 'Je Shortcut: name, icon oder image, color und eine Aktion: source, media_content_id/media_content_type oder service/service_data.';
      help.style.cssText = 'font-size:0.9em;margin-bottom:4px;color:var(--secondary-text-color)';
      var shortcutsInput = document.createElement('textarea');
      shortcutsInput.rows = 8;
      shortcutsInput.spellcheck = false;
      shortcutsInput.style.cssText = 'box-sizing:border-box;width:100%;font-family:monospace;padding:8px';
      shortcutsInput.value = JSON.stringify(this._config.shortcuts || [], null, 2);
      var error = document.createElement('div');
      error.style.cssText = 'color:var(--error-color);font-size:0.9em;min-height:1.2em;margin-top:4px';
      shortcutsInput.addEventListener('change', function () {
        try {
          var next = Object.assign({}, this._config);
          var shortcuts = parseShortcutText(shortcutsInput.value);
          if (shortcuts.length) next.shortcuts = shortcuts;
          else delete next.shortcuts;
          error.textContent = '';
          this._emitExtraConfig(next);
        } catch (e) {
          error.textContent = e.message || 'Ungültiges JSON.';
        }
      }.bind(this));
      wrap.append(shortcutsLabel, help, shortcutsInput, error);
      this.appendChild(wrap);
      this._extraOptions = wrap;
    };

    Editor.prototype._emitExtraConfig = function (config) {
      this._config = config;
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: config }, bubbles: true, composed: true
      }));
    };
  }

  customElements.whenDefined(TYPE).then(installCardExtension);
  customElements.whenDefined(EDITOR).then(installEditorExtension);
})();

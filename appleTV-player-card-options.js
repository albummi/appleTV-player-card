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
      '.shortcut-btn ha-icon{--mdc-icon-size:24px}' +
      '.appletv-shortcut-editor{display:block;margin:16px 0}' +
      '.appletv-shortcut-editor fieldset{border:1px solid var(--divider-color);border-radius:8px;margin:12px 0;padding:12px}' +
      '.appletv-shortcut-editor label{display:block;margin:8px 0 4px;font-weight:500}' +
      '.appletv-shortcut-editor input,.appletv-shortcut-editor select,.appletv-shortcut-editor textarea{' +
      'box-sizing:border-box;width:100%;padding:8px;color:var(--primary-text-color);' +
      'background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:4px}' +
      '.appletv-shortcut-editor textarea{font-family:monospace}' +
      '.appletv-shortcut-editor .shortcut-actions{display:flex;gap:8px;align-items:center}' +
      '.appletv-shortcut-editor .shortcut-actions button{margin-top:8px}' +
      '.appletv-shortcut-editor .shortcut-error{color:var(--error-color);min-height:1.2em}';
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

  function element(tag, attributes, text) {
    var node = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (key) {
      if (key === 'value') node.value = attributes[key];
      else if (key === 'type') node.type = attributes[key];
      else if (key === 'rows') node.rows = attributes[key];
      else node.setAttribute(key, attributes[key]);
    });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addField(parent, title, control) {
    var label = element('label', {}, title);
    parent.append(label, control);
    return control;
  }

  function installEditorExtension() {
    var Editor = customElements.get(EDITOR);
    if (!Editor || Editor.prototype._shortcutsEditorExtended) return;
    Editor.prototype._shortcutsEditorExtended = true;
    var originalRender = Editor.prototype._render;

    Editor.prototype._render = function () {
      originalRender.apply(this, arguments);
      if (!this._config) return;
      var wrap = this._extraOptions;
      if (!wrap) {
        wrap = element('div', { class: 'appletv-shortcut-editor' });
        this.appendChild(wrap);
        this._extraOptions = wrap;
      }
      addShortcutStyles(this.shadowRoot || this);
      this._renderShortcutOptions(wrap);
    };

    Editor.prototype._renderShortcutOptions = function (wrap) {
      var editor = this;
      var config = this._config || {};
      wrap.replaceChildren();

      var title = element('h3', {}, 'Shortcuts');
      var intro = element('p', {}, 'Lege Schnellwahltasten an. Pro Shortcut kannst du ein MDI-Icon oder Bild sowie eine Quelle, Medienwiedergabe oder einen Home-Assistant-Service konfigurieren.');
      wrap.append(title, intro);

      var statesInput = element('input', { type: 'text', value: Array.isArray(config.shortcuts_states) ? config.shortcuts_states.join(', ') : '' });
      statesInput.placeholder = 'off, standby, idle';
      addField(wrap, 'Shortcuts nur bei diesen Player-Zuständen anzeigen (kommagetrennt; leer = immer)', statesInput);
      statesInput.addEventListener('change', function () {
        var next = Object.assign({}, editor._config);
        var states = statesInput.value.split(',').map(function (value) { return value.trim(); }).filter(Boolean);
        if (states.length) next.shortcuts_states = states;
        else delete next.shortcuts_states;
        editor._emitExtraConfig(next);
      });

      var shortcuts = Array.isArray(config.shortcuts) ? config.shortcuts : [];
      var list = element('div');
      wrap.appendChild(list);
      var error = element('div', { class: 'shortcut-error' });
      wrap.appendChild(error);

      function saveShortcuts(nextShortcuts) {
        var next = Object.assign({}, editor._config);
        if (nextShortcuts.length) next.shortcuts = nextShortcuts;
        else delete next.shortcuts;
        error.textContent = '';
        editor._emitExtraConfig(next);
      }

      function renderList() {
        list.replaceChildren();
        shortcuts.forEach(function (item, index) {
          item = Object.assign({}, item || {});
          var box = element('fieldset');
          box.appendChild(element('legend', {}, 'Shortcut ' + (index + 1)));
          addField(box, 'Name', element('input', { type: 'text', value: item.name || '' })).placeholder = 'Netflix';
          var nameInput = box.querySelector('input');
          nameInput.addEventListener('change', function () { item.name = nameInput.value.trim(); saveShortcuts(shortcuts); });

          var iconInput = element('input', { type: 'text', value: item.icon || '' });
          iconInput.placeholder = 'mdi:television-play';
          addField(box, 'Shortcut-Icon (MDI)', iconInput);
          iconInput.addEventListener('change', function () { item.icon = iconInput.value.trim(); if (item.icon) delete item.image; saveShortcuts(shortcuts); });

          var imageInput = element('input', { type: 'url', value: item.image || '' });
          imageInput.placeholder = 'https://example.com/logo.png';
          addField(box, 'Oder Bild-URL', imageInput);
          imageInput.addEventListener('change', function () { item.image = imageInput.value.trim(); if (item.image) delete item.icon; saveShortcuts(shortcuts); });

          var colorInput = element('input', { type: 'text', value: item.color || '' });
          colorInput.placeholder = '#ffffff oder CSS-Farbname';
          addField(box, 'Farbe (optional)', colorInput);
          colorInput.addEventListener('change', function () { item.color = colorInput.value.trim(); saveShortcuts(shortcuts); });

          var action = element('select');
          [
            ['source', 'Quelle/App auswählen'],
            ['media', 'Medien abspielen'],
            ['service', 'Home-Assistant-Service']
          ].forEach(function (choice) { action.appendChild(element('option', { value: choice[0] }, choice[1])); });
          action.value = item.service ? 'service' : (item.media_content_id ? 'media' : 'source');
          addField(box, 'Aktion', action);

          var actionFields = element('div');
          box.appendChild(actionFields);
          function renderAction() {
            actionFields.replaceChildren();
            if (action.value === 'source') {
              var sourceInput = element('input', { type: 'text', value: item.source || '' });
              sourceInput.placeholder = 'Apple TV';
              addField(actionFields, 'Quellenname', sourceInput);
              sourceInput.addEventListener('change', function () { item.source = sourceInput.value.trim(); delete item.media_content_id; delete item.media_content_type; delete item.service; delete item.service_data; saveShortcuts(shortcuts); });
            } else if (action.value === 'media') {
              var idInput = element('input', { type: 'text', value: item.media_content_id || '' });
              addField(actionFields, 'Media Content ID', idInput);
              idInput.addEventListener('change', function () { item.media_content_id = idInput.value.trim(); delete item.source; delete item.service; delete item.service_data; saveShortcuts(shortcuts); });
              var typeInput = element('input', { type: 'text', value: item.media_content_type || 'music' });
              typeInput.placeholder = 'music, video, ...';
              addField(actionFields, 'Media Content Type', typeInput);
              typeInput.addEventListener('change', function () { item.media_content_type = typeInput.value.trim(); saveShortcuts(shortcuts); });
            } else {
              var serviceInput = element('input', { type: 'text', value: item.service || '' });
              serviceInput.placeholder = 'script.turn_on';
              addField(actionFields, 'Service (domain.service)', serviceInput);
              serviceInput.addEventListener('change', function () { item.service = serviceInput.value.trim(); delete item.source; delete item.media_content_id; delete item.media_content_type; saveShortcuts(shortcuts); });
              var dataInput = element('textarea', { rows: 4, value: JSON.stringify(item.service_data || {}, null, 2) });
              addField(actionFields, 'Service-Daten (JSON-Objekt)', dataInput);
              dataInput.addEventListener('change', function () {
                try {
                  var data = dataInput.value.trim() ? JSON.parse(dataInput.value) : {};
                  if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('JSON muss ein Objekt sein.');
                  item.service_data = data;
                  saveShortcuts(shortcuts);
                } catch (e) { error.textContent = e.message || 'Ungültiges JSON.'; }
              });
            }
          }
          action.addEventListener('change', renderAction);
          renderAction();

          var buttons = element('div', { class: 'shortcut-actions' });
          var remove = element('button', { type: 'button' }, 'Shortcut entfernen');
          remove.addEventListener('click', function () {
            shortcuts.splice(index, 1);
            saveShortcuts(shortcuts);
          });
          buttons.appendChild(remove);
          box.appendChild(buttons);
          list.appendChild(box);
        });
      }
      renderList();

      var add = element('button', { type: 'button' }, 'Shortcut hinzufügen');
      add.addEventListener('click', function () {
        shortcuts.push({ name: '', icon: 'mdi:television-play', source: '' });
        saveShortcuts(shortcuts);
      });
      wrap.appendChild(add);
    };

    Editor.prototype._emitExtraConfig = function (config) {
      this._config = config;
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: config }, bubbles: true, composed: true
      }));
      if (this._extraOptions) this._renderShortcutOptions(this._extraOptions);
    };
  }

  customElements.whenDefined(TYPE).then(installCardExtension);
  customElements.whenDefined(EDITOR).then(installEditorExtension);
})();

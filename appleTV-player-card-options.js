(function () {
  'use strict';

  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var STYLE_ID = 'appletv-shortcuts-style';

  function parseServiceValue(value) {
    var trimmed = String(value).trim();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (trimmed === 'null') return null;
    if (trimmed !== '' && !isNaN(Number(trimmed))) return Number(trimmed);
    return value;
  }

  function triggerShortcut(card, shortcut) {
    var entityId = card._config && card._config.entity;
    if (!entityId || !card._hass) return;

    if (shortcut.service_domain && shortcut.service_name) {
      var serviceData = Object.assign({ entity_id: entityId }, shortcut.service_data || {});
      card._hass.callService(shortcut.service_domain, shortcut.service_name, serviceData);
      return;
    }
    if (shortcut.service) {
      var parts = String(shortcut.service).split('.', 2);
      if (parts.length === 2) {
        card._hass.callService(parts[0], parts[1], Object.assign(
          { entity_id: entityId }, shortcut.service_data || {}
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
    if (root.querySelector && root.querySelector('#' + STYLE_ID)) return;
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
      '.appletv-shortcut-editor input,.appletv-shortcut-editor select{box-sizing:border-box;width:100%;padding:8px;' +
      'color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:4px}' +
      '.appletv-shortcut-editor .service-data-row{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;margin:8px 0}' +
      '.appletv-shortcut-editor .shortcut-actions{display:flex;gap:8px;align-items:center;margin-top:12px}' +
      '.appletv-shortcut-editor .shortcut-error{color:var(--error-color);min-height:1.2em}' +
      '.appletv-shortcut-editor .icon-preview{display:inline-flex;align-items:center;gap:8px;margin-top:6px}';
    if (root.appendChild) root.appendChild(style);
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
      else node.setAttribute(key, attributes[key]);
    });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addField(parent, title, control) {
    parent.append(element('label', {}, title), control);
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
      addShortcutStyles(this);
      this._renderShortcutOptions(wrap);
    };

    Editor.prototype._renderShortcutOptions = function (wrap) {
      var editor = this;
      var config = this._config || {};
      wrap.replaceChildren();
      wrap.append(
        element('h3', {}, 'Schnellwahltasten'),
        element('p', {}, 'Hier kannst du Schnellwahltasten direkt über Formularfelder anlegen und bearbeiten.')
      );

      var statesInput = addField(wrap, 'Schnellwahltasten nur bei diesen Player-Zuständen anzeigen (kommagetrennt; leer = immer)',
        element('input', { type: 'text', value: Array.isArray(config.shortcuts_states) ? config.shortcuts_states.join(', ') : '' }));
      statesInput.placeholder = 'off, standby, idle';
      statesInput.addEventListener('change', function () {
        var next = Object.assign({}, editor._config);
        var states = statesInput.value.split(',').map(function (value) { return value.trim(); }).filter(Boolean);
        if (states.length) next.shortcuts_states = states;
        else delete next.shortcuts_states;
        editor._emitExtraConfig(next);
      });

      var shortcuts = Array.isArray(config.shortcuts) ? config.shortcuts.map(function (item) { return Object.assign({}, item); }) : [];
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

      function renderShortcut(item, index) {
        var box = element('fieldset');
        box.appendChild(element('legend', {}, 'Schnellwahltaste ' + (index + 1)));

        var nameInput = addField(box, 'Name', element('input', { type: 'text', value: item.name || '' }));
        nameInput.placeholder = 'Netflix';
        nameInput.addEventListener('change', function () { item.name = nameInput.value.trim(); saveShortcuts(shortcuts); });

        var appearance = element('select');
        [['icon', 'MDI-Icon'], ['image', 'Bild/Logo']].forEach(function (choice) {
          appearance.appendChild(element('option', { value: choice[0] }, choice[1]));
        });
        appearance.value = item.image ? 'image' : 'icon';
        addField(box, 'Symboltyp', appearance);

        var symbolFields = element('div');
        box.appendChild(symbolFields);
        function renderSymbol() {
          symbolFields.replaceChildren();
          if (appearance.value === 'icon') {
            var iconInput = addField(symbolFields, 'MDI-Icon', element('input', { type: 'text', value: item.icon || '' }));
            iconInput.placeholder = 'mdi:television-play';
            iconInput.addEventListener('change', function () { item.icon = iconInput.value.trim(); delete item.image; saveShortcuts(shortcuts); });
            var preview = element('div', { class: 'icon-preview' });
            if (iconInput.value.trim()) {
              var icon = element('ha-icon', { icon: iconInput.value.trim() });
              preview.append(icon, element('span', {}, 'Vorschau'));
            }
            symbolFields.appendChild(preview);
          } else {
            var imageInput = addField(symbolFields, 'Bild-/Logo-URL', element('input', { type: 'url', value: item.image || '' }));
            imageInput.placeholder = '/local/logo.png oder https://example.com/logo.png';
            imageInput.addEventListener('change', function () { item.image = imageInput.value.trim(); delete item.icon; saveShortcuts(shortcuts); });
          }
        }
        appearance.addEventListener('change', renderSymbol);
        renderSymbol();

        var colorInput = addField(box, 'Farbe (optional)', element('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(item.color || '') ? item.color : '#ffffff' }));
        colorInput.addEventListener('change', function () { item.color = colorInput.value; saveShortcuts(shortcuts); });

        var action = element('select');
        [['source', 'Quelle/App auswählen'], ['media', 'Medien abspielen'], ['service', 'Home-Assistant-Service ausführen']].forEach(function (choice) {
          action.appendChild(element('option', { value: choice[0] }, choice[1]));
        });
        action.value = item.service || item.service_domain ? 'service' : (item.media_content_id ? 'media' : 'source');
        addField(box, 'Aktion', action);
        var actionFields = element('div');
        box.appendChild(actionFields);

        function renderAction() {
          actionFields.replaceChildren();
          if (action.value === 'source') {
            var sourceInput = addField(actionFields, 'Quellenname', element('input', { type: 'text', value: item.source || '' }));
            sourceInput.placeholder = 'Apple TV';
            sourceInput.addEventListener('change', function () {
              item.source = sourceInput.value.trim();
              delete item.media_content_id; delete item.media_content_type;
              delete item.service; delete item.service_domain; delete item.service_name; delete item.service_data;
              saveShortcuts(shortcuts);
            });
          } else if (action.value === 'media') {
            var idInput = addField(actionFields, 'Media Content ID', element('input', { type: 'text', value: item.media_content_id || '' }));
            idInput.addEventListener('change', function () {
              item.media_content_id = idInput.value.trim();
              delete item.source; delete item.service; delete item.service_domain; delete item.service_name; delete item.service_data;
              saveShortcuts(shortcuts);
            });
            var typeInput = addField(actionFields, 'Media Content Type', element('input', { type: 'text', value: item.media_content_type || 'music' }));
            typeInput.placeholder = 'music, video, ...';
            typeInput.addEventListener('change', function () { item.media_content_type = typeInput.value.trim(); saveShortcuts(shortcuts); });
          } else {
            var domainInput = addField(actionFields, 'Service-Bereich (Domain)', element('input', { type: 'text', value: item.service_domain || (item.service || '').split('.')[0] || '' }));
            domainInput.placeholder = 'script';
            domainInput.addEventListener('change', function () { item.service_domain = domainInput.value.trim(); delete item.source; delete item.media_content_id; delete item.media_content_type; saveShortcuts(shortcuts); });
            var serviceNameInput = addField(actionFields, 'Service', element('input', { type: 'text', value: item.service_name || (item.service || '').split('.')[1] || '' }));
            serviceNameInput.placeholder = 'turn_on';
            serviceNameInput.addEventListener('change', function () { item.service_name = serviceNameInput.value.trim(); delete item.source; delete item.media_content_id; delete item.media_content_type; saveShortcuts(shortcuts); });

            var dataTitle = element('h4', {}, 'Zusätzliche Service-Daten (optional)');
            actionFields.appendChild(dataTitle);
            var dataRows = element('div');
            actionFields.appendChild(dataRows);
            var serviceData = Object.assign({}, item.service_data || {});
            function renderDataRows() {
              dataRows.replaceChildren();
              Object.keys(serviceData).forEach(function (key) {
                var line = element('div', { class: 'service-data-row' });
                var keyInput = element('input', { type: 'text', value: key });
                keyInput.setAttribute('aria-label', 'Datenname');
                keyInput.placeholder = 'Datenname';
                var valueInput = element('input', { type: 'text', value: String(serviceData[key]) });
                valueInput.setAttribute('aria-label', 'Wert');
                valueInput.placeholder = 'Wert';
                var removeData = element('button', { type: 'button' }, 'Entfernen');
                keyInput.addEventListener('change', function () {
                  var newKey = keyInput.value.trim();
                  if (!newKey) return;
                  var value = serviceData[key];
                  delete serviceData[key];
                  serviceData[newKey] = value;
                  item.service_data = serviceData;
                  saveShortcuts(shortcuts);
                });
                valueInput.addEventListener('change', function () {
                  serviceData[key] = parseServiceValue(valueInput.value);
                  item.service_data = serviceData;
                  saveShortcuts(shortcuts);
                });
                removeData.addEventListener('click', function () {
                  delete serviceData[key];
                  item.service_data = serviceData;
                  saveShortcuts(shortcuts);
                });
                line.append(keyInput, valueInput, removeData);
                dataRows.appendChild(line);
              });
            }
            renderDataRows();
            var addData = element('button', { type: 'button' }, 'Service-Datum hinzufügen');
            addData.addEventListener('click', function () {
              var newKey = 'data_' + (Object.keys(serviceData).length + 1);
              serviceData[newKey] = '';
              item.service_data = serviceData;
              saveShortcuts(shortcuts);
            });
            actionFields.appendChild(addData);
          }
        }
        action.addEventListener('change', renderAction);
        renderAction();

        var remove = element('button', { type: 'button' }, 'Schnellwahltaste entfernen');
        remove.addEventListener('click', function () {
          shortcuts.splice(index, 1);
          saveShortcuts(shortcuts);
        });
        box.appendChild(remove);
        list.appendChild(box);
      }

      shortcuts.forEach(renderShortcut);
      var add = element('button', { type: 'button' }, 'Schnellwahltaste hinzufügen');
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

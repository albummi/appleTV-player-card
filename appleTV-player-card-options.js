(function () {
  'use strict';

  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var STYLE_ID = 'appletv-shortcuts-style';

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
      '.appletv-shortcut-editor .shortcut-error{color:var(--error-color);min-height:1.2em}';
    root.appendChild(style);
  }

  function runShortcut(card, shortcut) {
    var entityId = card._config && card._config.entity;
    if (!entityId || !card._hass) return;

    var target = String(shortcut.target || '').trim();
    if (!target) return;

    if (shortcut.target_type === 'url') {
      card._hass.callService('media_player', 'play_media', {
        entity_id: entityId,
        media_content_id: target,
        media_content_type: 'url'
      });
    } else {
      card._hass.callService('media_player', 'select_source', {
        entity_id: entityId,
        source: target
      });
    }
  }

  function updateShortcuts(card) {
    var root = card.shadowRoot;
    if (!root || !card._config) return;
    var row = root.getElementById('appletv-shortcut-row');
    if (!row) {
      row = document.createElement('div');
      row.id = 'appletv-shortcut-row';
      row.className = 'shortcut-row';
      var volume = root.getElementById('vol');
      if (volume) volume.insertAdjacentElement('beforebegin', row);
      else {
        var haCard = root.querySelector('ha-card');
        if (haCard) haCard.appendChild(row);
      }
      addShortcutStyles(root);
    }

    var config = card._config;
    var entityState = card._hass && card._hass.states[config.entity];
    var stateName = entityState ? entityState.state : 'unavailable';
    var visibleStates = config.shortcuts_states;
    var stateAllowed = !Array.isArray(visibleStates) || visibleStates.length === 0 || visibleStates.indexOf(stateName) !== -1;
    var shortcuts = Array.isArray(config.shortcuts) ? config.shortcuts : [];

    row.replaceChildren();
    row.hidden = !stateAllowed || shortcuts.length === 0;
    shortcuts.forEach(function (shortcut) {
      if (!shortcut || !shortcut.name || !shortcut.target) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'shortcut-btn';
      if (shortcut.color) button.style.color = shortcut.color;
      if (shortcut.image) {
        var image = document.createElement('img');
        image.src = shortcut.image;
        image.alt = '';
        button.appendChild(image);
      } else if (shortcut.icon) {
        var icon = document.createElement('ha-icon');
        icon.setAttribute('icon', shortcut.icon);
        button.appendChild(icon);
      }
      var label = document.createElement('span');
      label.textContent = shortcut.name;
      button.appendChild(label);
      button.addEventListener('click', function () { runShortcut(card, shortcut); });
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

  function createElement(tag, attributes, text) {
    var node = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (key) {
      if (key === 'value') node.value = attributes[key];
      else node.setAttribute(key, attributes[key]);
    });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addField(parent, labelText, control) {
    parent.append(createElement('label', {}, labelText), control);
    return control;
  }

  function installEditorExtension() {
    var Editor = customElements.get(EDITOR);
    if (!Editor || Editor.prototype._shortcutTargetsEditor) return;
    Editor.prototype._shortcutTargetsEditor = true;
    var originalRender = Editor.prototype._render;

    Editor.prototype._render = function () {
      originalRender.apply(this, arguments);
      if (!this._config) return;
      var wrap = this._shortcutTargetOptions;
      if (!wrap) {
        wrap = createElement('div', { class: 'appletv-shortcut-editor' });
        this.appendChild(wrap);
        this._shortcutTargetOptions = wrap;
      }
      addShortcutStyles(this);
      this._renderShortcutTargets(wrap);
    };

    Editor.prototype._renderShortcutTargets = function (wrap) {
      var editor = this;
      var config = this._config || {};
      var shortcuts = Array.isArray(config.shortcuts) ? config.shortcuts.map(function (item) {
        var copy = Object.assign({}, item);
        // Migrate the earlier source-based shortcut configuration to the new target field.
        if (!copy.target && copy.source) {
          copy.target = copy.source;
          copy.target_type = 'app';
        }
        return copy;
      }) : [];
      wrap.replaceChildren();
      wrap.append(
        createElement('h3', {}, 'Ziele / Schnellwahltasten'),
        createElement('p', {}, 'Lege im Formular zum Beispiel Apple TV, Netflix oder YouTube an. Wähle als Zieltyp eine App/Quelle oder eine URL.')
      );

      var statesInput = addField(wrap, 'Schnellwahltasten bei diesen Player-Zuständen anzeigen (kommagetrennt; leer = immer)',
        createElement('input', { type: 'text', value: Array.isArray(config.shortcuts_states) ? config.shortcuts_states.join(', ') : '' }));
      statesInput.placeholder = 'off, standby, idle';
      statesInput.addEventListener('change', function () {
        var next = Object.assign({}, editor._config);
        var states = statesInput.value.split(',').map(function (value) { return value.trim(); }).filter(Boolean);
        if (states.length) next.shortcuts_states = states;
        else delete next.shortcuts_states;
        editor._emitShortcutTargetConfig(next);
      });

      var list = createElement('div');
      wrap.appendChild(list);
      var error = createElement('div', { class: 'shortcut-error' });
      wrap.appendChild(error);

      function save() {
        var next = Object.assign({}, editor._config);
        next.shortcuts = shortcuts.filter(function (item) { return item.name && item.target; });
        if (!next.shortcuts.length) delete next.shortcuts;
        error.textContent = '';
        editor._emitShortcutTargetConfig(next);
      }

      shortcuts.forEach(function (shortcut, index) {
        var box = createElement('fieldset');
        box.appendChild(createElement('legend', {}, 'Ziel ' + (index + 1)));

        var nameInput = addField(box, 'Anzeigename', createElement('input', { type: 'text', value: shortcut.name || '' }));
        nameInput.placeholder = 'Netflix';
        nameInput.addEventListener('change', function () { shortcut.name = nameInput.value.trim(); save(); });

        var typeSelect = createElement('select');
        typeSelect.append(
          createElement('option', { value: 'app' }, 'App / Quelle'),
          createElement('option', { value: 'url' }, 'URL')
        );
        typeSelect.value = shortcut.target_type === 'url' ? 'url' : 'app';
        addField(box, 'Zieltyp', typeSelect);

        var targetInput = addField(box, 'Ziel (App-/Quellenname oder URL)', createElement('input', {
          type: typeSelect.value === 'url' ? 'url' : 'text', value: shortcut.target || ''
        }));
        targetInput.placeholder = typeSelect.value === 'url' ? 'https://example.com' : 'Netflix';
        targetInput.addEventListener('change', function () { shortcut.target = targetInput.value.trim(); save(); });
        typeSelect.addEventListener('change', function () {
          shortcut.target_type = typeSelect.value;
          targetInput.type = typeSelect.value === 'url' ? 'url' : 'text';
          targetInput.placeholder = typeSelect.value === 'url' ? 'https://example.com' : 'Netflix';
          save();
        });

        var iconInput = addField(box, 'MDI-Icon (optional, z. B. mdi:netflix)', createElement('input', { type: 'text', value: shortcut.icon || '' }));
        iconInput.placeholder = 'mdi:television-play';
        iconInput.addEventListener('change', function () { shortcut.icon = iconInput.value.trim(); if (shortcut.icon) delete shortcut.image; save(); });

        var imageInput = addField(box, 'Bild-/Logo-URL (optional; ersetzt das Icon)', createElement('input', { type: 'text', value: shortcut.image || '' }));
        imageInput.placeholder = '/local/netflix.png oder https://example.com/logo.png';
        imageInput.addEventListener('change', function () { shortcut.image = imageInput.value.trim(); if (shortcut.image) delete shortcut.icon; save(); });

        var colorInput = addField(box, 'Farbe (optional)', createElement('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(shortcut.color || '') ? shortcut.color : '#ffffff' }));
        colorInput.addEventListener('change', function () { shortcut.color = colorInput.value; save(); });

        var removeButton = createElement('button', { type: 'button' }, 'Ziel entfernen');
        removeButton.addEventListener('click', function () { shortcuts.splice(index, 1); save(); });
        box.appendChild(removeButton);
        list.appendChild(box);
      });

      var addButton = createElement('button', { type: 'button' }, 'Ziel hinzufügen');
      addButton.addEventListener('click', function () {
        shortcuts.push({ name: '', target_type: 'app', target: '', icon: 'mdi:television-play' });
        save();
      });
      wrap.appendChild(addButton);
    };

    Editor.prototype._emitShortcutTargetConfig = function (config) {
      this._config = config;
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: config }, bubbles: true, composed: true
      }));
      if (this._shortcutTargetOptions) this._renderShortcutTargets(this._shortcutTargetOptions);
    };
  }

  customElements.whenDefined(TYPE).then(installCardExtension);
  customElements.whenDefined(EDITOR).then(installEditorExtension);
})();

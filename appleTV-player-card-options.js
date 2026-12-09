(function () {
  'use strict';

  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var STYLE_ID = 'appletv-shortcuts-style';
  var DEFAULT_SC_STATES = ['off', 'standby', 'idle'];

  var SCHEMA = [
    { name: 'entity', required: true, selector: { entity: { domain: 'media_player' } } },
    { name: 'volume_entity', selector: { entity: { domain: 'media_player' } } },
    { name: 'ticker', selector: { boolean: {} } },
    {
      name: 'shortcuts_states',
      selector: {
        select: {
          multiple: true,
          mode: 'list',
          options: [
            { value: 'off', label: 'Aus' },
            { value: 'standby', label: 'Standby' },
            { value: 'idle', label: 'Leerlauf (Startbildschirm)' }
          ]
        }
      }
    },
    {
      name: 'shortcuts',
      selector: {
        object: {
          multiple: true,
          label_field: 'name',
          fields: {
            name: { label: 'Name', required: true, selector: { text: {} } },
            icon: { label: 'Icon (z. B. mdi:radio)', selector: { icon: {} } },
            image: { label: 'Bild-URL statt Icon (optional)', selector: { text: {} } },
            source: { label: 'App / Quelle (select_source, z. B. Netflix)', selector: { text: {} } },
            media_content_type: { label: 'Medientyp (play_media, z. B. music)', selector: { text: {} } },
            media_content_id: { label: 'Stream-URL / Medien-ID (play_media)', selector: { text: {} } },
            service: { label: 'Eigener Service (z. B. script.radio_swr3)', selector: { text: {} } },
            service_data: { label: 'Service-Daten (optional)', selector: { object: {} } }
          }
        }
      }
    }
  ];

  var LABELS = {
    entity: 'Player (Anzeige, Play/Pause, Power)',
    volume_entity: 'Lautstärke-Entität (optional)',
    ticker: 'Laufschrift bei langem Text',
    shortcuts_states: 'Shortcuts anzeigen bei Zustand',
    shortcuts: 'Shortcuts'
  };
  var HELPERS = {
    volume_entity: 'Leer lassen blendet die Lautstärkeleiste aus.',
    ticker: 'Nur während der Wiedergabe und nur, wenn der Text nicht passt.',
    shortcuts_states: 'Standard: Aus, Standby und Leerlauf.',
    shortcuts: 'Pro Eintrag genügt EINE Aktion: App/Quelle, Stream-URL oder eigener Service.'
  };

  function addShortcutStyles(root) {
    if (root.querySelector && root.querySelector('#' + STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = '.shortcut-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;flex:0 0 auto}' +
      '.shortcut-btn{display:flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:6px 10px;' +
      'background:var(--secondary-background-color);color:var(--primary-text-color);cursor:pointer}' +
      '.shortcut-btn img{width:24px;height:24px;object-fit:contain}' +
      '.shortcut-btn ha-icon{--mdc-icon-size:24px}';
    root.appendChild(style);
  }

  function serviceParts(service) {
    var parts = String(service || '').split('.', 2);
    return parts.length === 2 ? parts : null;
  }

  function runShortcut(card, shortcut) {
    var entityId = card._config && card._config.entity;
    if (!entityId || !card._hass) return;

    if (shortcut.service) {
      var parts = serviceParts(shortcut.service);
      if (parts) {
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
      if (!shortcut || !shortcut.name) return;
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

  function installEditorExtension() {
    var Editor = customElements.get(EDITOR);
    if (!Editor || Editor.prototype._nativeShortcutForm) return;
    Editor.prototype._nativeShortcutForm = true;

    // Replace the former custom JSON editor with Home Assistant's native ha-form
    // and the original object selector schema.
    Editor.prototype._render = function () {
      if (!this._config) return;
      if (!this._form) {
        var editor = this;
        var form = document.createElement('ha-form');
        form.schema = SCHEMA;
        form.computeLabel = function (schema) { return LABELS[schema.name] || schema.name; };
        form.computeHelper = function (schema) { return HELPERS[schema.name] || ''; };
        form.addEventListener('value-changed', function (event) {
          event.stopPropagation();
          var config = Object.assign({}, editor._config, event.detail.value || {});
          if (!config.volume_entity) delete config.volume_entity;
          if (!config.shortcuts || !config.shortcuts.length) delete config.shortcuts;
          editor._config = config;
          editor.dispatchEvent(new CustomEvent('config-changed', {
            detail: { config: config }, bubbles: true, composed: true
          }));
        });
        this._form = form;
        this.appendChild(form);
      }
      this._form.hass = this._hass;
      this._form.data = Object.assign(
        { ticker: true, shortcuts_states: DEFAULT_SC_STATES.slice() },
        this._config
      );
    };
  }

  customElements.whenDefined(TYPE).then(installCardExtension);
  customElements.whenDefined(EDITOR).then(installEditorExtension);
})();

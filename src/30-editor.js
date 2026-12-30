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

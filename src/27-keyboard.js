  // Keyboard lifecycle is independent from the remote handset.
  let activeKeyboardOwner=null;
  Object.assign(AppleTvPlayerCard.prototype,{
    _keyboardEntry(){const h=this._hass;return this._config?.keyboard_config_entry_id||this._keyboardRegistry?.entry||h?.entities?.[this._config?.entity]?.config_entry_id||'';},
    _keyboardSensor(){return this._config?.keyboard_sensor||this._keyboardRegistry?.sensor||'';},
    _keyboardSupported(){return !!(this._keyboardEntry()&&this._hass?.services?.apple_tv?.set_keyboard_text);},
    _resolveKeyboardRegistry(){
      const h=this._hass,c=this._config;if(!h?.callWS||!c?.entity||c.editor_preview||!this.isConnected)return;
      const key=[c.entity,this._remoteId(),c.keyboard_sensor||'',c.keyboard_config_entry_id||''].join('|');
      if(this._keyboardLookupKey===key&&(this._keyboardLookupPending||Date.now()<(this._keyboardLookupUntil||0)))return;
      this._keyboardLookupKey=key;this._keyboardLookupPending=true;this._keyboardLookupError='';const gen=++this._keyboardLookupGeneration;
      const remote=this._remoteId();
      const sensors=Object.keys(h.states||{}).filter(id=>id.startsWith('binary_sensor.')&&(/keyboard|tastatur|teclado|tastiera/i.test(id+' '+(h.states[id]?.attributes?.friendly_name||''))||h.entities?.[id]?.device_id&&h.entities[id].device_id===h.entities?.[c.entity]?.device_id));
      const ids=[...new Set([c.entity,remote,c.keyboard_sensor,...sensors].filter(Boolean))];
      const normalize=result=>Array.isArray(result)?result:Object.entries(result||{}).map(([id,row])=>row?{entity_id:id,...row}:null).filter(Boolean);
      const getOne=async id=>{try{return await h.callWS({type:'config/entity_registry/get',entity_id:id});}catch{return null;}};
      (async()=>{
        let rows;try{rows=normalize(await h.callWS({type:'config/entity_registry/get_entries',entity_ids:ids}));}catch{rows=(await Promise.all(ids.map(getOne))).filter(Boolean);}
        let player=rows.find(r=>r.entity_id===c.entity),rem=rows.find(r=>r.entity_id===remote);
        if(!player?.config_entry_id){player=await getOne(c.entity)||player;}
        let entry=c.keyboard_config_entry_id||player?.config_entry_id||rem?.config_entry_id||h.entities?.[c.entity]?.config_entry_id||'';
        const device=player?.device_id||rem?.device_id||h.entities?.[c.entity]?.device_id;
        const isKeyboard=r=>r.entity_id?.startsWith('binary_sensor.')&&(/keyboard|tastatur|teclado|tastiera/i.test([r.translation_key,r.unique_id,r.original_name,r.name,r.entity_id].join(' ')))&&((entry&&r.config_entry_id===entry)||(device&&r.device_id===device));
        let sensor=c.keyboard_sensor||rows.find(isKeyboard)?.entity_id||'';
        if(!sensor||!entry){try{const all=await h.callWS({type:'config/entity_registry/list'});if(Array.isArray(all)){const p=all.find(r=>r.entity_id===c.entity);entry=entry||p?.config_entry_id||'';sensor=sensor||all.find(isKeyboard)?.entity_id||'';}}catch(e){this._keyboardLookupError=String(e?.message||e);}}
        if(this._keyboardLookupGeneration!==gen||!this.isConnected)return;
        this._keyboardRegistry={entry,sensor};this._keyboardLookupError=!entry?'config_entry_missing':!sensor?'keyboard_sensor_missing':'';
        this._keyboardLookupUntil=Date.now()+(entry&&sensor?300000:15000);
      })().catch(e=>{if(this._keyboardLookupGeneration===gen){this._keyboardLookupError=String(e?.message||e);this._keyboardLookupUntil=Date.now()+15000;}}).finally(()=>{if(this._keyboardLookupGeneration===gen){this._keyboardLookupPending=false;this._updateKeyboard();}});
    },
    _openKeyboard(manual=false){
      if(this._config.editor_preview||!this.isConnected||activeKeyboardOwner&&activeKeyboardOwner!==this)return;
      if(this._keyboardDialog){this._keyboardInput?.focus();return;}
      this._keyboardManual=manual;activeKeyboardOwner=this;this._keyboardReturnFocus=this.shadowRoot.activeElement||document.activeElement;
      const dialog=document.createElement('dialog');dialog.className='appletv-keyboard-dialog';dialog.setAttribute('aria-label',tr(this._hass,'remote_keyboard'));
      const style=document.createElement('style');style.textContent='.appletv-keyboard-dialog{box-sizing:border-box;width:min(92vw,520px);max-width:100%;max-height:90dvh;padding:20px;border:0;border-radius:20px;background:var(--card-background-color,#202124);color:var(--primary-text-color,#fff);overflow:auto}.appletv-keyboard-dialog::backdrop{background:#0009}.appletv-keyboard-dialog header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;font-weight:600}.appletv-keyboard-dialog input{box-sizing:border-box;width:100%;font-size:16px;padding:14px;border:1px solid #888;border-radius:10px;background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#111)}.appletv-keyboard-dialog button{min-height:44px;padding:8px 14px;border:0;border-radius:10px;background:var(--primary-color,#337acc);color:white;cursor:pointer}.appletv-keyboard-dialog button:disabled{opacity:.45}.appletv-keyboard-dialog .keyboard-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.appletv-keyboard-dialog small{display:block;overflow-wrap:anywhere}@media(max-width:600px) and (pointer:coarse){.appletv-keyboard-dialog{position:fixed;inset:0;margin:0;width:100%;height:100dvh;max-height:100dvh;border-radius:0;padding:max(16px,env(safe-area-inset-top)) 16px 16px}}';dialog.append(style);
      const header=document.createElement('header');const title=document.createElement('span');title.textContent=tr(this._hass,'remote_keyboard');const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label',tr(this._hass,'remote_close'));close.onclick=()=>{this._haptic();this._closeKeyboard(true);};header.append(title,close);dialog.append(header);
      const input=document.createElement('input');input.type='text';input.autocomplete='off';input.autocapitalize='off';input.setAttribute('aria-label',tr(this._hass,'remote_keyboard'));input.placeholder=tr(this._hass,'keyboard_placeholder');dialog.append(input);
      const actions=document.createElement('div');actions.className='keyboard-actions';for(const [service,key] of [['set_keyboard_text','keyboard_send'],['append_keyboard_text','keyboard_append'],['clear_keyboard_text','keyboard_clear']]){const b=document.createElement('button');b.type='button';b.textContent=tr(this._hass,key);b.dataset.keyboardAction=service;b.onclick=()=>{this._haptic();this._keyboardSend(service);};actions.append(b);}dialog.append(actions);
      const hint=document.createElement('small');dialog.append(hint);this._keyboardDialog=dialog;this._keyboardBox=dialog;this._keyboardInput=input;this._keyboardHint=hint;document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();this._closeKeyboard(true);});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();this._keyboardSend('set_keyboard_text');}});dialog.showModal();this._updateKeyboard();input.focus();
    },
    _closeKeyboard(suppress=false){if(suppress)this._keyboardDismissed=true;this._keyboardDialog?.close();this._keyboardDialog?.remove();this._keyboardDialog=null;this._keyboardBox=null;this._keyboardInput=null;this._keyboardManual=false;if(activeKeyboardOwner===this)activeKeyboardOwner=null;this._keyboardReturnFocus?.focus?.({preventScroll:true});this._keyboardReturnFocus=null;},
    _updateKeyboard(){
      if(!this.isConnected||!this._config||this._config.editor_preview)return;
      const sensor=this._keyboardSensor(),state=this._hass?.states?.[sensor]?.state,focused=state==='on';
      if(!focused){if(this._keyboardFocused)this._closeKeyboard();this._keyboardDismissed=false;}
      this._keyboardFocused=focused;
      if(focused&&!this._keyboardDismissed&&!this._keyboardDialog&&this._visible!==false&&!document.hidden)this._openKeyboard();
      if(!this._keyboardDialog)return;
      const supported=this._keyboardSupported();this._keyboardInput.disabled=!supported||state==='off';
      for(const b of this._keyboardDialog.querySelectorAll('[data-keyboard-action]'))b.disabled=this._keyboardInput.disabled||!this._hass?.services?.apple_tv?.[b.dataset.keyboardAction]||!!this._keyboardBusy;
      this._keyboardHint.textContent=tr(this._hass,!supported?(this._keyboardLookupPending?'keyboard_detecting':'keyboard_unavailable'):state==='off'?'keyboard_focus_required':'keyboard_ready')+(this._keyboardLookupError?' ('+this._keyboardLookupError+')':'');
    },
    async _keyboardSend(service){if(this._config.editor_preview||this._keyboardBusy||!this._keyboardSupported()||!this._hass?.services?.apple_tv?.[service]||this._hass?.states?.[this._keyboardSensor()]?.state==='off')return;const input=this._keyboardInput;if(!input)return;const data={config_entry_id:this._keyboardEntry()};if(service!=='clear_keyboard_text')data.text=input.value;this._keyboardBusy=true;this._updateKeyboard();try{await this._service('apple_tv',service,data);if(this._keyboardInput===input&&service!=='set_keyboard_text')input.value='';}catch(e){this._error(e);}finally{this._keyboardBusy=false;this._updateKeyboard();}}
  });

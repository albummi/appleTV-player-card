  CSS += `
  ha-card[data-background=transparent]{background:transparent}
  ha-card[data-background=gradient]{background:linear-gradient(145deg,var(--card-background-color,#202633),var(--primary-color,#4285f4))}
  ha-card[data-design=frosted],ha-card[data-background=cover]{isolation:isolate}
  ha-card[data-design=frosted] .art,ha-card[data-background=cover] .art{position:absolute;inset:0;height:100%;z-index:-1;opacity:.38}
  ha-card[data-design=frosted] .art img.cover,ha-card[data-background=cover] .art img.cover{width:100%;height:100%;max-width:none;max-height:none;object-fit:cover}
  ha-card[data-design=frosted] .txt{margin-top:auto}
  ha-card[data-design=frosted] .row,ha-card[data-frame=frosted]{backdrop-filter:blur(12px);background-color:color-mix(in srgb,var(--card-background-color,#222) 65%,transparent);border-radius:16px}
  ha-card.sc[data-design=frosted] .art,ha-card.sc[data-background=cover] .art{position:relative;z-index:auto;opacity:1;height:auto}
  ha-card[data-design=compact]{display:grid;grid-template-columns: minmax(0,1fr) minmax(0,2fr);grid-template-rows:minmax(0,1fr) auto auto}
  ha-card[data-design=compact] .art{grid-row:1/3;height:100%}ha-card[data-design=compact] .vol,ha-card[data-design=compact] .seek{grid-column:1/-1}
  ha-card[data-design=launcher] .grid{grid-auto-rows:minmax(76px,1fr)}
  ha-card[data-frame=accent_shadow]{box-shadow:inset 0 0 0 1px var(--primary-color),0 0 16px color-mix(in srgb,var(--primary-color) 45%,transparent)}
  ha-card[data-controls=square] .btn{border-radius:8px}ha-card[data-controls=ios] .btn{border-radius:14px;background:color-mix(in srgb,var(--primary-color) 20%,var(--secondary-background-color))}
  ha-card .art img.cover{max-width:var(--cover-size,100%);max-height:var(--cover-size,100%);object-fit:var(--cover-fit,contain);aspect-ratio:var(--cover-ratio,auto)}
  ha-card[data-app-style=text] .tile img,ha-card[data-app-style=text] .tile ha-icon{display:none}
  ha-card[data-app-style=icon] .tile span{display:none}
  ha-card[data-orientation=landscape]{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto auto}ha-card[data-orientation=landscape] .art{grid-row:1/3;height:100%}ha-card[data-orientation=landscape] .seek,ha-card[data-orientation=landscape] .vol{grid-column:1/-1}
  @container (min-width:500px){ha-card[data-orientation=auto]:not(.sc){display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto auto}ha-card[data-orientation=auto]:not(.sc) .art{grid-row:1/3;height:100%}ha-card[data-orientation=auto] .seek,ha-card[data-orientation=auto] .vol{grid-column:1/-1}}
  .seek{width:100%;flex:0 0 auto}.seek input{width:100%;margin:0;accent-color:var(--primary-color)}
  .remote-panel{position:absolute;inset:0;z-index:20;display:flex;justify-content:center;align-items:flex-start;overflow:auto;overscroll-behavior:contain;padding:2px 6px 6px;background:color-mix(in srgb,var(--card-background-color,#222) 92%,transparent);box-sizing:border-box}
  .remote-shell{padding-top:30px;position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:22px 9px 8px;width:min(100%,194px);border-radius:26px;background:linear-gradient(145deg,#d9dadd,#a5a8ad);box-sizing:border-box;box-shadow:0 6px 18px #0005}
  .remote-panel .remote-key{display:flex;align-items:center;justify-content:center;min-height:40px;min-width:0;border:1px solid #444;border-radius:22px;background:#202124;color:#fff;cursor:pointer;box-shadow:0 2px 3px #0004;touch-action:manipulation}
  .remote-panel .remote-key ha-icon{--mdc-icon-size:24px;pointer-events:none}
  .remote-panel .remote-key:active{background:#56585d;transform:scale(.96)}
  .remote-panel .remote-key:focus-visible{outline:2px solid #1677ff;outline-offset:2px}
  .remote-pad{grid-column:1/-1;aspect-ratio:1;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);border-radius:50%;overflow:hidden;background:#202124;border:2px solid #494b50}
  .remote-panel .remote-pad .remote-key{min-height:0;border:0;border-radius:0;box-shadow:none;padding:0}
  .remote-up{grid-area:1/2}.remote-left{grid-area:2/1}.remote-select{grid-area:2/2}.remote-right{grid-area:2/3}.remote-down{grid-area:3/2}
  .remote-panel .remote-pad .remote-select{border:1px solid #62646a;border-radius:50%;background:#34363a}
  .remote-panel .remote-pad .remote-select:active{background:#56585d}
  .remote-panel .remote-volume_up{border-radius:22px 22px 4px 4px}.remote-panel .remote-volume_down{border-radius:4px 4px 22px 22px;margin-top:-4px}
  .remote-shell.remote-full{width:min(100%,210px)}.remote-full .remote-power{grid-column:1;justify-self:start;width:40px}.remote-panel .remote-close{position:absolute;right:5px;top:5px;width:23px;height:23px;min-height:23px;border:0;border-radius:50%;background:#666;color:white;padding:0}.remote-panel .remote-close ha-icon{--mdc-icon-size:14px}.remote-panel .remote-keyboard:not(.remote-key){grid-column:1/-1;min-width:0;color:#171717}.remote-panel .remote-key.remote-keyboard{grid-column:1/-1}.remote-keyboard input{box-sizing:border-box;width:100%;font-size:16px;padding:8px;border-radius:8px;border:1px solid #888;background:white;color:#111}.keyboard-actions{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.keyboard-actions button{flex:1;padding:8px 4px;border:0;border-radius:8px;background:#28282a;color:white;font-size:12px}.keyboard-actions button:disabled{opacity:.5}.remote-keyboard small{display:block;font-size:11px;color:#333} #remoteButton{z-index:12}

  #volumeSelect{color:var(--primary-text-color);background:var(--secondary-background-color);border:0;padding:4px;max-width:100%}
  ha-card.low .mi.tick,ha-card.offscreen .mi.tick,ha-card.no-animation .mi.tick{animation:none;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  ha-card.low,ha-card.low *{backdrop-filter:none!important;transition:none!important;box-shadow:none!important}
  ha-card:not(.low):not(.no-animation) .art img{transition:opacity .15s ease}
  @media(prefers-reduced-motion:reduce){ha-card *{animation:none!important;transition:none!important}}
  `;

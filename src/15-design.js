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
  .remote-panel{position:absolute;inset:12% 8%;z-index:10;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px;background:var(--card-background-color,#222);border-radius:16px;box-shadow:0 8px 20px #0005}.remote-panel button{border:0;border-radius:12px;background:var(--secondary-background-color);color:var(--primary-text-color);cursor:pointer}#remoteButton{z-index:12}
  #volumeSelect{color:var(--primary-text-color);background:var(--secondary-background-color);border:0;padding:4px;max-width:100%}
  ha-card.low .mi.tick,ha-card.offscreen .mi.tick,ha-card.no-animation .mi.tick{animation:none;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  ha-card.low,ha-card.low *{backdrop-filter:none!important;transition:none!important;box-shadow:none!important}
  ha-card:not(.low):not(.no-animation) .art img{transition:opacity .15s ease}
  @media(prefers-reduced-motion:reduce){ha-card *{animation:none!important;transition:none!important}}
  `;

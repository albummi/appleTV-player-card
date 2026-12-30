/* AppleTV Player Card - Home Assistant Lovelace */
(function () {
  'use strict';

  var VERSION = '1.9.4-dev';
  const I18N = /*__I18N__*/ {};
  function language(h){const l=String(h?.language||'en').slice(0,2);return I18N[l]?l:'en';}
  function tr(h,key){return I18N[language(h)]?.[key]||I18N.en?.[key]||key;}
  var TYPE = 'appletv-player-card';
  var EDITOR = TYPE + '-editor';
  var DEFAULT_STATES = ['off', 'standby', 'idle'];
  var ASLEEP = { off: true, standby: true, unavailable: true, idle: true };
  var APP_LAUNCHERS = {
    'apple-tv': { label: 'Apple TV', icon: 'mdi:television-play', source: 'Apple TV', aliases: ['TV','Apple TV+','Apple TV Plus','com.apple.TV','com.apple.TVWatchList'], appId: 'com.apple.TVWatchList' },
    netflix: { label: 'Netflix', icon: 'mdi:movie-open', source: 'Netflix' },
    'prime-video': { label: 'Prime Video', icon: 'mdi:amazon', source: 'Prime Video' },
    'apple-music': { label: 'Apple Music', icon: 'mdi:music', source: 'Music', aliases: ['Musik','Apple Music','Musica','Música','com.apple.TVMusic','com.apple.Music'], appId: 'com.apple.TVMusic' },
    'app-store': { label: 'App Store', icon: 'mdi:apple', source: 'App Store', appId: 'com.apple.TVAppStore' },
    arcade: { label: 'Apple Arcade', icon: 'mdi:gamepad-variant', source: 'Arcade', aliases: ['Apple Arcade'], appId: 'com.apple.Arcade' },
    youtube: {label:'YouTube',icon:'mdi:youtube',source:'YouTube'},
    'disney-plus': {label:'Disney+',icon:'mdi:movie',source:'Disney+',aliases:['Disney Plus']},
    photos: { label: 'Photos', icon: 'mdi:image', source: 'Photos', aliases: ['Fotos','Foto'], appId: 'com.apple.TVPhotos' }
  };
  var STUB = {
    entity: 'media_player.appletv', remote_entity: '', volume_entity: 'media_player.arc',
    volume_visibility: 'off_idle', remaining_time: true, ticker: true, mute_button: false,
    shortcuts_states: DEFAULT_STATES.slice(), app_launch_1: 'apple-tv', app_launch_2: 'netflix',
    app_launch_3: 'prime-video', app_launch_4: '', app_launch_5: '', app_launch_6: '', app_launch_7: '', app_launch_8: '', app_launch_9: '', app_launch_10: '', custom_launchers: []
  };

  // V1.3 card layout and volume slider styling retained.

  // Self-contained app-identifying vector tiles; no remote image requests.
  const APP_BADGES={
    'apple-tv':['#111','<text x="50" y="58" font-size="29" fill="white" text-anchor="middle" font-family="Arial" font-weight="bold">Apple TV</text>'],
    netflix:['#111','<path fill="#b20710" d="M32 17h13v66H32zM55 17h13v66H55z"/><path fill="#e50914" d="M32 17h13l23 66H55z"/>'],
    'prime-video':['#087cb9','<text x="50" y="51" fill="white" font-size="25" text-anchor="middle" font-family="Arial" font-weight="bold">prime</text><path d="M22 60Q50 77 77 58" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/>'],
    'apple-music':['#fa315b','<path fill="white" d="M42 25l34-7v47a13 10 0 1 1-7-8V35l-20 4v34a13 10 0 1 1-7-8z"/>'],
    'app-store':['#168bf5','<path d="M27 67L53 24M45 24l29 50M23 58h54" stroke="white" stroke-width="8" stroke-linecap="round"/>'],
    arcade:['#e94d37','<rect x="22" y="34" width="56" height="32" rx="14" fill="white"/><path d="M34 50h14m-7-7v14" stroke="#e94d37" stroke-width="4"/><circle cx="64" cy="50" r="4" fill="#e94d37"/>'],
    photos:['#fff',Array.from({length:8},(_,i)=>'<ellipse cx="50" cy="29" rx="12" ry="23" transform="rotate('+i*45+' 50 50)" fill="'+['#ff4949','#ff9c26','#ffdb35','#80c64a','#20bfa9','#37a5ff','#7361d5','#d84eaa'][i]+'" opacity=".8"/>').join('')],
    youtube:['#fff','<rect x="15" y="27" width="70" height="46" rx="13" fill="#ff0033"/><path d="M44 39l21 11-21 11z" fill="white"/>'],
    'disney-plus':['#101d48','<path d="M12 39Q50 4 88 39" stroke="#70c8ff" stroke-width="3" fill="none"/><text x="50" y="59" font-size="22" fill="white" font-family="Arial" text-anchor="middle">Disney+</text>']
  };
  function appBadge(name){const norm=v=>String(v||'').normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').trim().toLowerCase();const n=norm(name);if(!n)return '';const key=Object.keys(APP_LAUNCHERS).find(k=>[k,APP_LAUNCHERS[k].label,APP_LAUNCHERS[k].source,APP_LAUNCHERS[k].appId,...(APP_LAUNCHERS[k].aliases||[])].some(a=>norm(a)===n));const b=APP_BADGES[key];return b?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="'+b[0]+'"/>'+b[1]+'</svg>'):'';}

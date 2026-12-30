/* AppleTV Player Card - Home Assistant Lovelace */
(function () {
  'use strict';

  var VERSION = '1.9.1-dev';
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
    photos: { label: 'Photos', icon: 'mdi:image', source: 'Photos', aliases: ['Fotos','Foto'], appId: 'com.apple.TVPhotos' }
  };
  var STUB = {
    entity: 'media_player.appletv', remote_entity: '', volume_entity: 'media_player.arc',
    volume_visibility: 'off_idle', remaining_time: true, ticker: true, mute_button: false,
    shortcuts_states: DEFAULT_STATES.slice(), app_launch_1: 'apple-tv', app_launch_2: 'netflix',
    app_launch_3: 'prime-video', app_launch_4: '', app_launch_5: '', app_launch_6: '', app_launch_7: '', app_launch_8: '', app_launch_9: '', app_launch_10: '', custom_launchers: []
  };

  // V1.3 card layout and volume slider styling retained.

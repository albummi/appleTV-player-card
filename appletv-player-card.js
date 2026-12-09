/* HACS entry point. Keep the implementation in dist/ and apply responsive sizing
 * without duplicating the full card bundle. */
(function () {
  'use strict';

  var CARD_NAME = 'appletv-player-card';
  var STYLE_ID = 'appletv-responsive-sizing';
  var RESPONSIVE_CSS = [
    ':host{display:block;height:100%!important;min-height:0!important;container-type:size}',
    'ha-card{height:100%!important;min-height:0!important;box-sizing:border-box;',
    'gap:clamp(2px,1.5cqh,12px)!important;padding:clamp(4px,2cqh,16px)!important}',
    '.mq.t{font-size:clamp(12px,5cqh,26px)!important;',
    'line-height:clamp(18px,7cqh,34px)!important;height:clamp(18px,7cqh,34px)!important}',
    '.mq.s{font-size:clamp(10px,4cqh,18px)!important;',
    'line-height:clamp(14px,5.5cqh,26px)!important;height:clamp(14px,5.5cqh,26px)!important}',
    '.row{gap:clamp(4px,4cqw,24px)!important}',
    '.btn{width:clamp(28px,14cqh,64px)!important;height:clamp(28px,14cqh,64px)!important}',
    '.btn.big{width:clamp(36px,19cqh,84px)!important;height:clamp(36px,19cqh,84px)!important}',
    '.btn ha-icon{--mdc-icon-size:clamp(16px,7cqh,30px)!important}',
    '.btn.big ha-icon{--mdc-icon-size:clamp(20px,9.5cqh,42px)!important}',
    '.btn.sm{width:clamp(24px,10cqh,48px)!important;height:clamp(24px,10cqh,48px)!important}',
    '.vol{gap:clamp(3px,2cqw,10px)!important}',
    '.vol input{height:clamp(20px,8cqh,40px)!important}',
    '.vol .lbl{width:clamp(30px,10cqw,48px)!important;font-size:clamp(11px,3.5cqh,16px)!important}'
  ].join('');

  var nativeAttachShadow = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (options) {
    var root = nativeAttachShadow.call(this, options);
    if (this.localName !== CARD_NAME) return root;

    var applySizing = function () {
      if (!root.querySelector('ha-card') || root.getElementById(STYLE_ID)) return;
      var style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = RESPONSIVE_CSS;
      root.appendChild(style);
    };
    var observer = new MutationObserver(applySizing);
    observer.observe(root, { childList: true });
    applySizing();
    return root;
  };

  import('./dist/appleTV-player-card.js').catch(function (error) {
    console.error('AppleTV Player Card: implementation bundle could not be loaded.', error);
  });
})();

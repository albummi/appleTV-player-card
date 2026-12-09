import './appletv-player-card.js';

/*
 * Responsive sizing layer for small Home Assistant grid cards.
 * Keep the implementation in appletv-player-card.js; this entry point adds
 * sizing rules after each card has built its shadow DOM.
 */
(function () {
  'use strict';

  var TYPE = 'appletv-player-card';
  var STYLE_ID = 'appletv-player-card-responsive-sizing';
  var CSS = [
    ':host{display:block;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;container-type:size}',
    'ha-card{width:100%;height:100%;min-width:0;min-height:0!important;max-height:100%;box-sizing:border-box;overflow:hidden;',
    '  gap:clamp(4px,1.8cqb,12px);padding:clamp(6px,3cqi,16px)}',
    '.art{width:100%;min-width:0;min-height:0;overflow:hidden}',
    '.art img.cover{width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain}',
    '.txt{min-width:0;max-width:100%}',
    '.mq.t{height:auto;max-height:34px;font-size:clamp(14px,4cqi,26px);line-height:1.2}',
    '.mq.s{height:auto;max-height:26px;font-size:clamp(11px,3cqi,18px);line-height:1.2}',
    '.row{min-width:0;max-width:100%;gap:clamp(4px,2cqi,24px)}',
    '.btn{flex:0 1 auto;width:clamp(36px,13cqb,64px);height:clamp(36px,13cqb,64px);aspect-ratio:1;box-sizing:border-box}',
    '.btn.big{width:clamp(42px,17cqb,84px);height:clamp(42px,17cqb,84px)}',
    '.btn ha-icon{--mdc-icon-size:clamp(20px,7cqb,30px)}',
    '.btn.big ha-icon{--mdc-icon-size:clamp(24px,9cqb,42px)}',
    '.vol{min-width:0;gap:clamp(4px,1.5cqi,10px)}',
    '.btn.sm{width:clamp(32px,10cqb,48px);height:clamp(32px,10cqb,48px)}',
    '.vol .lbl{flex:0 0 auto;width:clamp(32px,10cqi,48px);font-size:clamp(11px,3cqi,16px)}',
    '.vol input{min-width:0;width:0;height:clamp(24px,8cqb,40px)}',
    '.grid{width:100%;height:100%;min-height:0;max-height:100%;grid-auto-rows:minmax(0,1fr);align-content:stretch;',
    '  gap:clamp(4px,1.8cqi,12px);overflow-y:auto}',
    '.tile{height:auto;min-width:0;min-height:0;padding:clamp(4px,2cqi,8px);gap:clamp(3px,1.5cqb,8px)}',
    '.tile ha-icon,.tile img{--mdc-icon-size:clamp(20px,10cqb,40px);width:clamp(20px,10cqb,40px);height:clamp(20px,10cqb,40px)}',
    '.tile span{font-size:clamp(10px,3.5cqi,16px);line-height:1.2}',
    '@container (max-height:280px){.vol{gap:3px}.vol .lbl{display:none}.mq.s{display:none}}'
  ].join('\n');

  function applySizing(card) {
    if (!card || !card.shadowRoot || card.shadowRoot.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    card.shadowRoot.appendChild(style);
  }

  var Card = customElements.get(TYPE);
  if (!Card) return;

  var originalSetConfig = Card.prototype.setConfig;
  Card.prototype.setConfig = function (config) {
    originalSetConfig.call(this, config);
    applySizing(this);
  };

  var originalConnectedCallback = Card.prototype.connectedCallback;
  if (originalConnectedCallback) {
    Card.prototype.connectedCallback = function () {
      originalConnectedCallback.call(this);
      applySizing(this);
    };
  }

  /* Also cover an instance created before this resource finished loading. */
  Array.prototype.forEach.call(document.querySelectorAll(TYPE), applySizing);
})();

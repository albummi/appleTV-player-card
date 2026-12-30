  if (!customElements.get(TYPE)) customElements.define(TYPE, AppleTvPlayerCard);
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, AppleTvPlayerCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TYPE, name: 'Apple TV Player Card', description: 'Apple TV Player Card v' + VERSION, preview: false });
})();

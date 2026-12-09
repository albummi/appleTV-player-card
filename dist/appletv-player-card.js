/* Home Assistant entry point. Keep the card implementation in dist and apply
 * responsive sizing after the implementation has built its shadow DOM. */
import './dist/appletv-player-card.js';

const Card = customElements.get('appletv-player-card');
if (Card && !Card.prototype._responsiveSizingPatched) {
  const build = Card.prototype._build;
  Card.prototype._build = function () {
    build.call(this);
    const root = this.shadowRoot;
    if (!root || root.getElementById('appletv-responsive-sizing')) return;

    const style = document.createElement('style');
    style.id = 'appletv-responsive-sizing';
    style.textContent = `
      :host {
        display: block;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        max-height: 100%;
        overflow: hidden;
        container-type: size;
      }
      ha-card {
        box-sizing: border-box !important;
        display: grid !important;
        grid-template-rows: minmax(0, 1fr) auto auto auto;
        width: 100%;
        height: 100% !important;
        min-width: 0;
        min-height: 0 !important;
        max-height: 100%;
        gap: clamp(2px, 1.5cqh, 12px) !important;
        padding: clamp(4px, 2cqh, 16px) !important;
        overflow: hidden;
      }
      .art {
        min-width: 0;
        min-height: 0;
        overflow: hidden;
      }
      .art img.cover {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      .txt { min-width: 0; }
      .mq.t {
        height: clamp(16px, 7cqh, 34px);
        line-height: clamp(16px, 7cqh, 34px);
        font-size: clamp(11px, 5cqh, 26px);
      }
      .mq.s {
        height: clamp(13px, 5.5cqh, 26px);
        line-height: clamp(13px, 5.5cqh, 26px);
        font-size: clamp(9px, 4cqh, 18px);
      }
      .row { gap: clamp(3px, 4cqw, 24px); }
      .btn {
        width: clamp(20px, 14cqh, 64px);
        height: clamp(20px, 14cqh, 64px);
        flex: 0 0 auto;
      }
      .btn ha-icon { --mdc-icon-size: clamp(12px, 7cqh, 30px); }
      .btn.big {
        width: clamp(28px, 19cqh, 84px);
        height: clamp(28px, 19cqh, 84px);
      }
      .btn.big ha-icon { --mdc-icon-size: clamp(16px, 9cqh, 42px); }
      .btn.sm {
        width: clamp(20px, 11cqh, 48px);
        height: clamp(20px, 11cqh, 48px);
      }
      .vol { min-width: 0; gap: clamp(3px, 2cqw, 10px); }
      .vol input { min-width: 0; height: clamp(18px, 8cqh, 40px); }
      .vol .lbl {
        width: clamp(28px, 10cqw, 48px);
        font-size: clamp(10px, 3.5cqh, 16px);
      }
      .grid {
        width: 100%;
        height: 100%;
        max-height: 100%;
        min-height: 0;
        min-width: 0;
        grid-auto-rows: minmax(0, 1fr);
        align-content: stretch;
        gap: clamp(3px, 2cqh, 12px);
        overflow: hidden;
      }
      .tile {
        box-sizing: border-box;
        width: 100%;
        height: auto;
        min-height: 0;
        min-width: 0;
        gap: clamp(2px, 1.5cqh, 8px);
        padding: clamp(2px, 1.5cqh, 8px);
        overflow: hidden;
      }
      .tile ha-icon, .tile img {
        width: clamp(14px, 8cqh, 40px);
        height: clamp(14px, 8cqh, 40px);
        --mdc-icon-size: clamp(14px, 8cqh, 40px);
        flex: 0 1 auto;
      }
      .tile span {
        max-width: 100%;
        font-size: clamp(8px, 3.3cqh, 16px);
        line-height: clamp(10px, 4.2cqh, 20px);
      }
    `;
    root.appendChild(style);
  };
  Card.prototype._responsiveSizingPatched = true;
}

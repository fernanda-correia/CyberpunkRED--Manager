/**
 * ui.js — Componentes de UI reutilizáveis (toast, modal, etc.)
 */

/* ── Toast ─────────────────────────────────── */
function showToast(msg, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 2900);
}

/* ── Confirm Modal ──────────────────────────── */
function confirmModal(msg) {
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true">
        <div class="corner-tl"></div><div class="corner-tr"></div>
        <div class="corner-bl"></div><div class="corner-br"></div>
        <h3>⚠ Confirmar</h3>
        <p style="color:var(--text-dim);font-size:.95rem;margin-bottom:1rem">${msg}</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="cm-cancel">Cancelar</button>
          <button class="btn btn-danger" id="cm-ok">Confirmar</button>
        </div>
      </div>`;
        document.body.appendChild(overlay);
        overlay.querySelector('#cm-cancel').onclick = () => { overlay.remove(); resolve(false); };
        overlay.querySelector('#cm-ok').onclick = () => { overlay.remove(); resolve(true); };
        overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); resolve(false); } });
    });
}

/* ── Generic Dialog ────────────────────────── */
function openModal(html, { title = '', onOpen } = {}) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal-box" role="dialog" style="width:min(96vw,600px)">
      <div class="corner-tl"></div><div class="corner-tr"></div>
      <div class="corner-bl"></div><div class="corner-br"></div>
      ${title ? `<h3 style="margin-bottom:1.2rem">${title}</h3>` : ''}
      <div id="modal-body">${html}</div>
    </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    if (onOpen) onOpen(overlay);
    return overlay;
}

/* ── HP Selector ────────────────────────────── */
function renderHpSelector(container, hpAtual, hpMax, onChange) {
    function draw() {
        const pct = Math.max(0, Math.min(100, (hpAtual / hpMax) * 100));
        const cls = pct <= 25 ? 'critical' : pct <= 50 ? 'low' : '';
        container.innerHTML = `
      <div class="hp-bar-wrap">
        <div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">
          <span class="hud-label" style="margin:0">PV</span>
          <div style="display:flex;align-items:center;gap:.3rem">
            <button class="btn btn-sm" id="hp-minus" title="Reduzir HP">−</button>
            <span style="font-family:var(--font-hud);font-size:1.1rem;min-width:3.5rem;text-align:center;color:var(--red-bright)">
              ${hpAtual} <span style="font-size:.7rem;color:var(--text-dim)">/ ${hpMax}</span>
            </span>
            <button class="btn btn-sm" id="hp-plus" title="Aumentar HP">+</button>
          </div>
          <button class="btn btn-ghost btn-sm" id="hp-setmax" title="Ajustar máximo">Máx: ${hpMax}</button>
        </div>
        <div class="hp-bar-track">
          <div class="hp-bar-fill ${cls}" style="width:${pct}%"></div>
        </div>
      </div>`;

        container.querySelector('#hp-minus').onclick = () => {
            hpAtual = Math.max(0, hpAtual - 1); draw(); onChange(hpAtual, hpMax);
        };
        container.querySelector('#hp-plus').onclick = () => {
            hpAtual = Math.min(hpMax, hpAtual + 1); draw(); onChange(hpAtual, hpMax);
        };
        container.querySelector('#hp-setmax').onclick = () => {
            const v = prompt(`Novo HP máximo (atual: ${hpMax}):`, hpMax);
            if (v !== null && !isNaN(+v) && +v > 0) {
                hpMax = +v;
                hpAtual = Math.min(hpAtual, hpMax);
                draw(); onChange(hpAtual, hpMax);
            }
        };
    }
    draw();
}

/* ── Expose ─────────────────────────────────── */
window.UI = { showToast, confirmModal, openModal, renderHpSelector };

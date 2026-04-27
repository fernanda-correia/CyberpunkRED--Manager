/**
 * data.js — Camada de dados para o Gestor Cyberpunk RED
 * Persistência via API REST → PostgreSQL (Neon)
 *
 * A interface pública (window.DB) mantém a mesma assinatura
 * da versão anterior (localStorage), adicionando apenas DB.init()
 * que deve ser chamado antes de qualquer leitura.
 */

const DB_API = '/api';

/* ── Cache local (carregado do servidor no init) ── */
let _personagens = [];
let _campanhas = [];

/* ── Helpers ─────────────────────────────────── */
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* ── Init — busca todos os dados do servidor ─── */
async function _init() {
    const [pRes, cRes] = await Promise.all([
        fetch(`${DB_API}/personagens`).then(r => {
            if (!r.ok) throw new Error('Falha ao carregar personagens');
            return r.json();
        }),
        fetch(`${DB_API}/campanhas`).then(r => {
            if (!r.ok) throw new Error('Falha ao carregar campanhas');
            return r.json();
        })
    ]);
    _personagens = pRes;
    _campanhas = cRes;
}

/* ── Personagens ─────────────────────────────── */
function loadPersonagens() {
    return _personagens;
}

function savePersonagens(list) {
    _personagens = list;
    // Sync cada item para o banco
    list.forEach(p => {
        _syncPersonagem(p);
    });
}

function getPersonagem(id) {
    return _personagens.find(p => p.id === id) || null;
}

function upsertPersonagem(data) {
    const idx = _personagens.findIndex(p => p.id === data.id);
    let result;
    if (idx >= 0) {
        _personagens[idx] = { ..._personagens[idx], ...data, updatedAt: new Date().toISOString() };
        result = _personagens[idx];
    } else {
        result = {
            id: data.id || uid(),
            nome: '', alcunha: '', cargo: '', categoria: '',
            nivel: 1,
            hpAtual: 40, hpMax: 40,
            habilidades: [],
            anotacoes: '',
            foto: '',
            campanhaId: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...data
        };
        // Garante que o id gerado está no objeto
        if (!data.id) result.id = result.id;
        _personagens.push(result);
    }
    _syncPersonagem(result);
    return result;
}

function deletePersonagem(id) {
    _personagens = _personagens.filter(p => p.id !== id);
    fetch(`${DB_API}/personagens/${id}`, { method: 'DELETE' })
        .catch(err => console.error('Erro ao deletar personagem:', err));
}

function _syncPersonagem(data) {
    fetch(`${DB_API}/personagens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).catch(err => console.error('Erro ao sincronizar personagem:', err));
}

/* ── Campanhas ───────────────────────────────── */
function loadCampanhas() {
    return _campanhas;
}

function saveCampanhas(list) {
    _campanhas = list;
    list.forEach(c => {
        _syncCampanha(c);
    });
}

function getCampanha(id) {
    return _campanhas.find(c => c.id === id) || null;
}

function upsertCampanha(data) {
    const idx = _campanhas.findIndex(c => c.id === data.id);
    let result;
    if (idx >= 0) {
        _campanhas[idx] = { ..._campanhas[idx], ...data, updatedAt: new Date().toISOString() };
        result = _campanhas[idx];
    } else {
        result = {
            id: data.id || uid(),
            nome: 'Nova Campanha',
            descricao: '',
            fotos: [],
            personagens: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...data
        };
        if (!data.id) result.id = result.id;
        _campanhas.push(result);
    }
    _syncCampanha(result);
    return result;
}

function deleteCampanha(id) {
    _campanhas = _campanhas.filter(c => c.id !== id);
    fetch(`${DB_API}/campanhas/${id}`, { method: 'DELETE' })
        .catch(err => console.error('Erro ao deletar campanha:', err));
}

function _syncCampanha(data) {
    fetch(`${DB_API}/campanhas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).catch(err => console.error('Erro ao sincronizar campanha:', err));
}

/* ── Export JSON legível ─────────────────────── */
function exportFullJSON() {
    const data = {
        personagens: _personagens,
        campanhas: _campanhas,
        exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'cpred_data.json'; a.click();
    URL.revokeObjectURL(url);
}

/* ── Expose ──────────────────────────────────── */
window.DB = {
    init: _init,
    uid,
    loadPersonagens, savePersonagens, getPersonagem, upsertPersonagem, deletePersonagem,
    loadCampanhas, saveCampanhas, getCampanha, upsertCampanha, deleteCampanha,
    exportFullJSON
};

/**
 * data.js — Camada de dados para o Gestor Cyberpunk RED
 * Persistência via localStorage (simula arquivo JSON no browser)
 */

const DB_KEY_CHARS = 'cpred_personagens';
const DB_KEY_CAMPS = 'cpred_campanhas';

/* ── Helpers ─────────────────────────────────── */
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* ── Personagens ─────────────────────────────── */
function loadPersonagens() {
    try { return JSON.parse(localStorage.getItem(DB_KEY_CHARS)) || []; }
    catch { return []; }
}

function savePersonagens(list) {
    localStorage.setItem(DB_KEY_CHARS, JSON.stringify(list, null, 2));
}

function getPersonagem(id) {
    return loadPersonagens().find(p => p.id === id) || null;
}

function upsertPersonagem(data) {
    const list = loadPersonagens();
    const idx = list.findIndex(p => p.id === data.id);
    if (idx >= 0) {
        list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    } else {
        list.push({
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
        });
    }
    savePersonagens(list);
    return list.find(p => p.id === data.id) || list[list.length - 1];
}

function deletePersonagem(id) {
    const list = loadPersonagens().filter(p => p.id !== id);
    savePersonagens(list);
}

/* ── Campanhas ───────────────────────────────── */
function loadCampanhas() {
    try { return JSON.parse(localStorage.getItem(DB_KEY_CAMPS)) || []; }
    catch { return []; }
}

function saveCampanhas(list) {
    localStorage.setItem(DB_KEY_CAMPS, JSON.stringify(list, null, 2));
}

function getCampanha(id) {
    return loadCampanhas().find(c => c.id === id) || null;
}

function upsertCampanha(data) {
    const list = loadCampanhas();
    const idx = list.findIndex(c => c.id === data.id);
    if (idx >= 0) {
        list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    } else {
        list.push({
            id: data.id || uid(),
            nome: 'Nova Campanha',
            descricao: '',
            fotos: [],      // [{id, caminho, titulo, descricao}]
            personagens: [], // IDs
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...data
        });
    }
    saveCampanhas(list);
    return list.find(c => c.id === data.id) || list[list.length - 1];
}

function deleteCampanha(id) {
    saveCampanhas(loadCampanhas().filter(c => c.id !== id));
}

/* ── Export JSON legível ─────────────────────── */
function exportFullJSON() {
    const data = {
        personagens: loadPersonagens(),
        campanhas: loadCampanhas(),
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
    uid,
    loadPersonagens, savePersonagens, getPersonagem, upsertPersonagem, deletePersonagem,
    loadCampanhas, saveCampanhas, getCampanha, upsertCampanha, deleteCampanha,
    exportFullJSON
};

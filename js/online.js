// ============================================================
//  Clasificación mundial de OLEADAS con Firebase Firestore (plan gratuito).
//  Rellena projectId y apiKey para activarla. Vacío = solo clasificación local.
//  La apiKey web de Firebase es pública por diseño: la protección está en las
//  reglas de seguridad (docs/firestore.rules). El 1 vs CPU no se guarda online.
// ============================================================
'use strict';

const ONLINE = { projectId: 'the-legacy-ranking', apiKey: 'AIzaSyBuoHvYYmPUA0a_lIjX6rH6Ei4Y4Z7mYQg' };
const Online = {
  get ready() { return !!(ONLINE.projectId && ONLINE.apiKey); },
  base() { return 'https://firestore.googleapis.com/v1/projects/' + ONLINE.projectId + '/databases/(default)/documents'; },
  ints: ['wave', 'hits', 'specials', 'received'],

  async send(row) {
    const fields = {
      name: { stringValue: String(row.name).slice(0, 16) },
      fighter: { stringValue: String(row.fighter).slice(0, 16) },
      at: { timestampValue: new Date().toISOString() },
    };
    for (const k of this.ints) fields[k] = { integerValue: String(Math.max(0, Math.round(row[k]) || 0)) };
    const res = await fetch(this.base() + '/waves?key=' + ONLINE.apiKey, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields }),
    });
    if (!res.ok) throw Error('online ' + res.status);
  },

  async load() {
    const query = { structuredQuery: { from: [{ collectionId: 'waves' }], orderBy: [{ field: { fieldPath: 'wave' }, direction: 'DESCENDING' }], limit: 100 } };
    const res = await fetch(this.base() + ':runQuery?key=' + ONLINE.apiKey, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(query),
    });
    if (!res.ok) throw Error('online ' + res.status);
    const rows = (await res.json()).filter(r => r.document).map(({ document: { fields: f } }) => {
      const row = { name: f.name?.stringValue || '?', fighter: f.fighter?.stringValue || '?' };
      for (const k of this.ints) row[k] = Number(f[k]?.integerValue ?? 0);
      return row;
    });
    rows.sort((a, b) => b.wave - a.wave || b.hits - a.hits || a.received - b.received);
    return rows.slice(0, GAME.RANK_LIMIT);
  },
};

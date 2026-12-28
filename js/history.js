// Ausschließlich Fragen-IDs und die Katalogauswahl speichern, keine Spielerdaten.
export class HistoryStore {
  constructor(storage, key, catalogIds, defaultCatalogId) {
    this.storage = storage;
    this.key = key;
    this.catalogIds = catalogIds;
    this.defaultCatalogId = defaultCatalogId;
    this.state = { version: 1, selectedCatalog: defaultCatalogId, catalogs: {} };
    this.warning = "";
    this.refresh();
  }

  fail(message) {
    this.storage = null;
    this.warning = message + " Der Verlauf wird nur für die geöffnete Seite gemerkt und geht beim Neuladen verloren.";
  }

  refresh() {
    if (!this.storage) {
      if (!this.warning) this.fail("Dauerhaftes Speichern ist in diesem Browser nicht verfügbar.");
      return;
    }
    try {
      const raw = this.storage.getItem(this.key);
      if (raw === null) return;
      const data = JSON.parse(raw);
      if (data?.version !== 1 || typeof data.catalogs !== "object" || data.catalogs === null
        || Array.isArray(data.catalogs) || !this.catalogIds.includes(data.selectedCatalog)
        || Object.values(data.catalogs).some((ids) => !Array.isArray(ids) || ids.some((id) => typeof id !== "string"))) {
        throw new Error("Ungültiger Verlauf");
      }
      this.state = { version: 1, selectedCatalog: data.selectedCatalog,
        catalogs: Object.fromEntries(Object.entries(data.catalogs).map(([id, ids]) => [id, [...new Set(ids)]])) };
    } catch {
      this.fail("Der gespeicherte Fragenverlauf konnte nicht geladen werden.");
    }
  }

  get selectedCatalog() { return this.state.selectedCatalog; }

  getUsed(catalogId) {
    return new Set(this.state.catalogs[catalogId] ?? []);
  }

  persist() {
    if (!this.storage) return;
    try { this.storage.setItem(this.key, JSON.stringify(this.state)); }
    catch { this.fail("Der Fragenverlauf konnte nicht dauerhaft gespeichert werden."); }
  }

  select(catalogId) {
    if (!this.catalogIds.includes(catalogId)) throw new Error("Unbekannter Fragenkatalog");
    this.refresh();
    this.state.selectedCatalog = catalogId;
    this.persist();
  }

  markUsed(catalogId, ids) {
    if (!this.catalogIds.includes(catalogId)) throw new Error("Unbekannter Fragenkatalog");
    this.refresh();
    this.state.catalogs[catalogId] = [...new Set([...this.getUsed(catalogId), ...ids])];
    this.persist();
  }

  reset(catalogId) {
    if (!this.catalogIds.includes(catalogId)) throw new Error("Unbekannter Fragenkatalog");
    this.refresh();
    this.state.catalogs[catalogId] = [];
    this.persist();
  }
}

export function browserStorage() {
  try { return window.localStorage; }
  catch { return null; }
}

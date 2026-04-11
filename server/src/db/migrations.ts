import { store } from './client';

export function runMigrations(): void {
  // JSON store — nothing to migrate, just ensure the file exists
  const data = store.load();
  store.save(data);
}

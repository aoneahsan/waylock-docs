type Storage = {
  getSync: (key: string, options: {storage: 'localStorage'}) => unknown;
  setSync: (key: string, value: unknown, options: {storage: 'localStorage'}) => void;
};

let storage: Promise<Storage> | null = null;

/** What the guides remember, under the website's `waylock:` keys. Fetched the first time something is read or kept. */
export function openStorage(): Promise<Storage> {
  storage ??= import('strata-storage').then(({defineStorage}) =>
    defineStorage({namespace: 'waylock', keyPrefix: false, adapters: {localStorage: {}}, defaultStorages: ['localStorage']}) as unknown as Storage);
  return storage;
}

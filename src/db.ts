export interface Word {
  id: number;
  japanese: string;
  romaji: string;
  meaning: string;
  createdAt: number;
  nextReview: number;
  interval: number;
  easeFactor: number;
  repetitions: number;
}

const KEY = 'japanese_practice_words';

function loadAll(): Word[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveAll(words: Word[]) {
  localStorage.setItem(KEY, JSON.stringify(words));
}

export const db = {
  words: {
    toArray(): Word[] {
      return loadAll();
    },
    add(word: Omit<Word, 'id'>): number {
      const words = loadAll();
      const id = Date.now();
      words.push({ ...word, id });
      saveAll(words);
      return id;
    },
    update(id: number, changes: Partial<Word>) {
      const words = loadAll();
      const i = words.findIndex(w => w.id === id);
      if (i !== -1) words[i] = { ...words[i], ...changes };
      saveAll(words);
    },
    delete(id: number) {
      saveAll(loadAll().filter(w => w.id !== id));
    },
    orderByCreatedAtDesc(): Word[] {
      return loadAll().sort((a, b) => b.createdAt - a.createdAt);
    },
    getDue(): Word[] {
      const now = Date.now();
      return loadAll().filter(w => now >= w.nextReview);
    },
  },
};

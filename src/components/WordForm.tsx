import { useState } from 'react';
import { db, type Word } from '../db';
import { IconVolume } from '../icons';

interface Props {
  onSaved: () => void;
  editWord?: Word;
}

export default function WordForm({ onSaved, editWord }: Props) {
  const [japanese, setJapanese] = useState(editWord?.japanese ?? '');
  const [romaji, setRomaji] = useState(editWord?.romaji ?? '');
  const [meaning, setMeaning] = useState(editWord?.meaning ?? '');
  const [error, setError] = useState('');

  const speak = (text: string) => {
    if (!text.trim()) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    speechSynthesis.speak(utter);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!japanese.trim() || !romaji.trim() || !meaning.trim()) {
      setError('すべての項目を入力してください');
      return;
    }
    setError('');

    const now = Date.now();
    if (editWord) {
      db.words.update(editWord.id, { japanese, romaji, meaning });
    } else {
      db.words.add({
        japanese,
        romaji,
        meaning,
        createdAt: now,
        nextReview: now,
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
      });
    }
    onSaved();
  };

  return (
    <form className="word-form" onSubmit={handleSubmit}>
      <h2>{editWord ? '単語を編集' : '新しい単語を追加'}</h2>
      {error && <p className="error">{error}</p>}

      <label>
        日本語
        <div className="input-row">
          <input
            value={japanese}
            onChange={e => setJapanese(e.target.value)}
            placeholder="例: 食べる"
          />
          <button type="button" onClick={() => speak(japanese)}><IconVolume /></button>
        </div>
      </label>

      <label>
        ローマ字 (読み)
        <input
          value={romaji}
          onChange={e => setRomaji(e.target.value)}
          placeholder="例: taberu"
        />
      </label>

      <label>
        英語の意味
        <input
          value={meaning}
          onChange={e => setMeaning(e.target.value)}
          placeholder="例: to eat"
        />
      </label>

      <button type="submit" className="btn-primary">
        {editWord ? '保存' : '追加'}
      </button>
    </form>
  );
}

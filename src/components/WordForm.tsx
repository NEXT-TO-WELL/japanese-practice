import { useState, useEffect, useRef } from 'react';
import { db, type Word } from '../db';
import { IconVolume } from '../icons';

interface Props {
  onSaved: () => void;
  editWord?: Word;
}

interface TranslateResult {
  meaning: string;
  loading: boolean;
  error: string;
}

export default function WordForm({ onSaved, editWord }: Props) {
  const [japanese, setJapanese] = useState(editWord?.japanese ?? '');
  const [romaji, setRomaji] = useState(editWord?.romaji ?? '');
  const [meaning, setMeaning] = useState(editWord?.meaning ?? '');
  const [error, setError] = useState('');
  const [translation, setTranslation] = useState<TranslateResult>({ meaning: '', loading: false, error: '' });
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const speak = (text: string) => {
    if (!text.trim()) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    speechSynthesis.speak(utter);
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!japanese.trim()) {
      setTranslation({ meaning: '', loading: false, error: '' });
      return;
    }
    setTranslation(t => ({ ...t, loading: true, error: '' }));
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(japanese)}&langpair=ja|en`
        );
        const data = await res.json();
        if (data.responseStatus === 200) {
          setTranslation({ meaning: data.responseData.translatedText, loading: false, error: '' });
        } else {
          setTranslation({ meaning: '', loading: false, error: '翻訳に失敗しました' });
        }
      } catch {
        setTranslation({ meaning: '', loading: false, error: 'ネットワークエラー' });
      }
    }, 600);
  }, [japanese]);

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
    <div className="add-layout">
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

      <div className="translate-panel">
        <div className="translate-panel-title">翻訳</div>
        {!japanese.trim() && (
          <p className="translate-placeholder">日本語を入力すると翻訳が表示されます</p>
        )}
        {translation.loading && <p className="translate-loading">翻訳中...</p>}
        {translation.error && <p className="translate-error">{translation.error}</p>}
        {!translation.loading && translation.meaning && (
          <div className="translate-result">
            <p className="translate-word">{japanese}</p>
            <p className="translate-meaning">{translation.meaning}</p>
            <button
              type="button"
              className="btn-use-translation"
              onClick={() => setMeaning(translation.meaning)}
            >
              意味欄に入力
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

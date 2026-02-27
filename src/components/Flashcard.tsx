import { useState } from 'react';
import { db, type Word } from '../db';
import { calcSrs, type Rating } from '../srs';
import { IconCalendar, IconRepeat, IconArrowLeft, IconArrowRight } from '../icons';

type Mode = 'select' | 'srs' | 'practice';

export default function Flashcard() {
  const [mode, setMode] = useState<Mode>('select');
  const [words, setWords] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const startSrs = () => {
    setWords(db.words.getDue());
    setIndex(0);
    setFlipped(false);
    setMode('srs');
  };

  const startPractice = () => {
    const all = db.words.toArray();
    // シャッフル
    const shuffled = [...all].sort(() => Math.random() - 0.5);
    setWords(shuffled);
    setIndex(0);
    setFlipped(false);
    setMode('practice');
  };

  const speak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    speechSynthesis.speak(utter);
  };

  const handleRating = (rating: Rating, word: Word) => {
    if (mode === 'srs') {
      const result = calcSrs(rating, word.interval, word.easeFactor, word.repetitions);
      db.words.update(word.id, result);
    }
    setFlipped(false);
    setIndex(i => i + 1);
  };

  const next = () => {
    setFlipped(false);
    setIndex(i => i + 1);
  };

  // モード選択画面
  if (mode === 'select') {
    const dueCount = db.words.getDue().length;
    const totalCount = db.words.toArray().length;
    return (
      <div className="mode-select">
        <h2>学習モードを選択</h2>
        <div className="mode-cards">
          <div className="mode-card" onClick={startSrs}>
            <div className="mode-icon"><IconCalendar /></div>
            <div className="mode-title">復習モード（SRS）</div>
            <div className="mode-desc">今日復習すべき単語を出題</div>
            <div className="mode-count">{dueCount} 単語</div>
          </div>
          <div className="mode-card" onClick={startPractice}>
            <div className="mode-icon"><IconRepeat /></div>
            <div className="mode-title">練習モード</div>
            <div className="mode-desc">全単語をランダムに繰り返す</div>
            <div className="mode-count">{totalCount} 単語</div>
          </div>
        </div>
      </div>
    );
  }

  const remaining = words.slice(index);

  if (remaining.length === 0) {
    return (
      <div className="flashcard-done">
        <p>{mode === 'srs' ? '今日の復習は完了です！' : '練習完了！'}</p>
        <button className="btn-primary" onClick={() => setMode('select')}>
          戻る
        </button>
      </div>
    );
  }

  const word = remaining[0];

  return (
    <div className="flashcard-container">
      <div className="flashcard-header">
        <button className="btn-back" onClick={() => setMode('select')}><IconArrowLeft /> 戻る</button>
        <p className="progress">{index + 1} / {words.length}</p>
        <span className="mode-label">{mode === 'srs' ? '復習' : '練習'}</span>
      </div>

      <div
        className="card"
        onClick={() => {
          if (!flipped) speak(word.japanese);
          setFlipped(f => !f);
        }}
      >
        {!flipped ? (
          <div className="card-front">
            <span className="card-text">{word.japanese}</span>
            <span className="card-hint">クリックして読み上げ・答えを見る</span>
          </div>
        ) : (
          <div className="card-back">
            <span className="card-romaji">{word.romaji}</span>
            <span className="card-meaning">{word.meaning}</span>
          </div>
        )}
      </div>

      {flipped && (
        mode === 'srs' ? (
          <div className="rating-buttons">
            {(['again', 'hard', 'good', 'easy'] as Rating[]).map(rating => {
              const result = calcSrs(rating, word.interval, word.easeFactor, word.repetitions);
              const days = Math.round(result.interval);
              const label = { again: 'もう一度', hard: '難しい', good: 'OK', easy: '簡単' }[rating];
              const dayLabel = days === 1 ? '1日後' : `${days}日後`;
              return (
                <button
                  key={rating}
                  className={`btn-${rating}`}
                  onClick={() => handleRating(rating, word)}
                >
                  <span className="btn-label">{label}</span>
                  <span className="btn-days">{dayLabel}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rating-buttons">
            <button className="btn-good" onClick={next}>次へ <IconArrowRight /></button>
          </div>
        )
      )}
    </div>
  );
}

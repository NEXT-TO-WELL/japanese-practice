import { useEffect, useState } from 'react';
import { db, type Word } from '../db';
import WordForm from './WordForm';
import { IconVolume, IconEdit, IconTrash } from '../icons';

export default function WordList() {
  const [words, setWords] = useState<Word[]>([]);
  const [editing, setEditing] = useState<Word | null>(null);

  const load = () => setWords(db.words.orderByCreatedAtDesc());

  useEffect(() => { load(); }, []);

  const speak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    speechSynthesis.speak(utter);
  };

  const deleteWord = (id: number) => {
    if (confirm('削除しますか？')) {
      db.words.delete(id);
      load();
    }
  };

  if (editing) {
    return <WordForm editWord={editing} onSaved={() => { setEditing(null); load(); }} />;
  }

  if (words.length === 0) {
    return <p className="empty">単語がまだありません。「+ 追加」から登録してください。</p>;
  }

  return (
    <div className="word-list">
      <h2>単語一覧 ({words.length})</h2>
      <table>
        <thead>
          <tr>
            <th>日本語</th>
            <th>ローマ字</th>
            <th>意味</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {words.map(word => (
            <tr key={word.id}>
              <td>{word.japanese}</td>
              <td>{word.romaji}</td>
              <td>{word.meaning}</td>
              <td className="actions">
                <button onClick={() => speak(word.japanese)} title="読み上げ"><IconVolume /></button>
                <button onClick={() => setEditing(word)} title="編集"><IconEdit /></button>
                <button onClick={() => deleteWord(word.id)} title="削除"><IconTrash /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

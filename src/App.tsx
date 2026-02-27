import { useState } from 'react';
import WordForm from './components/WordForm';
import WordList from './components/WordList';
import Flashcard from './components/Flashcard';

type Tab = 'list' | 'study' | 'add';

export default function App() {
  const [tab, setTab] = useState<Tab>('list');
  const [refreshKey, setRefreshKey] = useState(0);

  const goTo = (t: Tab) => {
    setTab(t);
    setRefreshKey(k => k + 1);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>日本語練習</h1>
        <nav className="nav">
          <button className={tab === 'list' ? 'active' : ''} onClick={() => goTo('list')}>
            単語帳
          </button>
          <button className={tab === 'study' ? 'active' : ''} onClick={() => goTo('study')}>
            学習
          </button>
          <button className={tab === 'add' ? 'active' : ''} onClick={() => goTo('add')}>
            + 追加
          </button>
        </nav>
      </header>

      <main className="main">
        {tab === 'list' && <WordList key={refreshKey} />}
        {tab === 'study' && <Flashcard key={refreshKey} />}
        {tab === 'add' && <WordForm onSaved={() => goTo('list')} />}
      </main>
    </div>
  );
}

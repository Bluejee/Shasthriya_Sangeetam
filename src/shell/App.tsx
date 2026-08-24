import { TalaTab } from '../tala/TalaTab';
import { RagaTab } from '../raga/RagaTab';
import { TABS, useTab } from './useTab';

export default function App() {
  const { tab, setTab } = useTab();

  return (
    <div className="app">
      <header className="masthead">
        <h1>Shasthriya Sangeetam</h1>
        <p>Carnatic music, taken apart — time on one side, pitch on the other.</p>
        <nav className="tabbar" role="tablist" aria-label="Sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'tab on' : 'tab'}
              onClick={() => setTab(t.id)}
            >
              <b>{t.label}</b>
              <small>{t.sub}</small>
            </button>
          ))}
        </nav>
      </header>

      {tab === 'tala' ? <TalaTab /> : <RagaTab />}
    </div>
  );
}

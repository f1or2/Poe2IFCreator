import { StashContainer } from './components/Stash/StashContainer';
import { EditorPanel } from './components/Editor/EditorPanel'; 
import { useStore } from './Store/useStore';

function App() {
  const { isAdvancedOpen } = useStore();

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: '#050505',
        color: '#fff',
        fontFamily: 'Segoe UI, sans-serif',
        overflow: 'hidden'
      }}
    >
      {/* 
        ЛІВА ЧАСТИНА (Обгортка). 
        Вона завжди є в DOM, просто плавно змінює ширину від 60% до 0%. 
      */}
      <div
        style={{
          width: isAdvancedOpen ? '0%' : '60%',
          opacity: isAdvancedOpen ? 0 : 1,
          borderRight: isAdvancedOpen ? 'none' : '2px solid #1a1a1a',
          transition: 'all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
          overflow: 'hidden' // Блокуємо контент, щоб він не вилазив при стисканні
        }}
      >
        {/* 
          ВАЖКИЙ КОНТЕНТ (Інвентар).
          Ми миттєво ВИДАЛЯЄМО його з DOM, коли відкриваються правила.
          Браузер анімує просто порожній чорний блок, тому лагів немає взагалі!
        */}
        {!isAdvancedOpen && (
          <div style={{ width: '60vw', padding: '24px', height: '100%', overflowY: 'auto', boxSizing: 'border-box' }}>
            <StashContainer />
          </div>
        )}
      </div>

      {/* ПРАВА ЧАСТИНА - Редактор. ПЛАВНО займає вільне місце */}
      <div
        style={{
          width: isAdvancedOpen ? '100%' : '40%',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0a0a0a',
          transition: 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)', // М'яка анімація
          boxSizing: 'border-box'
        }}
      >
        <EditorPanel />
      </div>
    </div>
  );
}

export default App;
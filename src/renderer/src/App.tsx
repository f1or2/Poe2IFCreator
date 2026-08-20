// src/renderer/src/App.tsx
import { StashContainer } from './components/Stash/StashContainer';
// Цей компонент ми створимо на наступному кроці:
import { EditorPanel } from './components/Editor/EditorPanel'; 

function App() {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',       // Займаємо всю висоту вікна
        backgroundColor: '#050505',
        color: '#fff',
        fontFamily: 'Segoe UI, sans-serif',
        overflow: 'hidden'     // Щоб нічого не вилазило за межі екрану
      }}
    >
      {/* ЛІВА ЧАСТИНА - 60% (Сховище) */}
      <div
        style={{
          width: '60%',
          padding: '24px',
          borderRight: '2px solid #1a1a1a', // Роздільник між панелями
          overflowY: 'auto' // Дозволяємо прокрутку, якщо інвентар великий
        }}
      >
        <StashContainer />
      </div>

      {/* ПРАВА ЧАСТИНА - 40% (Редактор та Симуляція) */}
      <div
        style={{
          width: '40%',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column', // Щоб вкладки були зверху, а контент під ними
          backgroundColor: '#0a0a0a'
        }}
      >
        <EditorPanel />
      </div>
    </div>
  );
}

export default App;
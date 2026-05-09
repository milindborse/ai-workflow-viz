import React, { useState } from 'react';
import './index.css';
import { Navbar } from './components/Navbar';
import { WorkflowStudio } from './components/WorkflowStudio';
import { Logs } from './components/Logs';
import { Dashboard } from './components/Dashboard';
import { Metrics } from './components/Metrics';
import { About } from './components/About';

function App() {
  const [page, setPage] = useState('studio');

  const renderPage = () => {
    switch (page) {
      case 'studio':    return <WorkflowStudio />;
      case 'logs':      return <Logs />;
      case 'dashboard': return <Dashboard onNavigate={setPage} />;
      case 'metrics':   return <Metrics />;
      case 'about':     return <About />;
      default:          return <WorkflowStudio />;
    }
  };

  // Studio page gets full remaining height, others get scrollable content area
  const isStudio = page === 'studio';

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      background: '#BBDEFB',
    }}>
      <Navbar page={page} onNavigate={setPage} />

      <main
        key={page}
        style={{
          flex: 1,
          marginTop: 56,
          overflow: isStudio ? 'hidden' : 'auto',
          display: 'flex',
          flexDirection: 'column',
          animation: 'fadeUp 0.3s ease both',
          padding: isStudio ? 0 : '20px 24px',
        }}
      >
        {renderPage()}
      </main>
    </div>
  );
}

export default App;

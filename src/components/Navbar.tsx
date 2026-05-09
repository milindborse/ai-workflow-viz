import React, { useState } from 'react';
import { WORKFLOWS } from '../data/workflowDefs';

const PAGES = [
  { id: 'studio',    label: 'Workflow Studio', icon: '⬡' },
  { id: 'logs',      label: 'Logs',            icon: '🧾' },
  { id: 'dashboard', label: 'Dashboard',       icon: '◈' },
  { id: 'metrics',   label: 'Metrics',         icon: '◉' },
  { id: 'about',     label: 'About',           icon: '◎' },
];

interface NavbarProps {
  page: string;
  onNavigate: (p: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ page, onNavigate }) => {
  const [hovered, setHovered] = useState<string | null>(null);

  const totalPipelines = WORKFLOWS.length;

  return (
    <header style={{
      height: 56,
      background: '#FFFFFF',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 6,
      position: 'fixed',
      top: 0, left: 0, right: 0,
      zIndex: 1000,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 20 }}>
        <div style={{
          width: 32, height: 32,
          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
        }}>⚡</div>
        <div>
          <span style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 800, fontSize: 15,
            color: '#0F172A', letterSpacing: '-0.3px',
          }}>AI<span style={{ color: '#6366F1' }}>Flow</span> Studio</span>
          <div style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'Fira Code, monospace', marginTop: -1 }}>
            {totalPipelines} pipelines
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ display: 'flex', gap: 2, flex: 1 }}>
        {PAGES.map(p => {
          const active = page === p.id;
          const hov = hovered === p.id;
          return (
            <button key={p.id}
              onClick={() => onNavigate(p.id)}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: active ? '#EEF2FF' : hov ? '#F8FAFF' : 'transparent',
                border: active ? '1px solid #C7D2FE' : '1px solid transparent',
                borderRadius: 8,
                padding: '5px 12px',
                color: active ? '#4F46E5' : hov ? '#6366F1' : '#64748B',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontWeight: active ? 700 : 500,
                fontSize: 12,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
                transition: 'all 0.15s',
                letterSpacing: '-0.1px',
              }}
            >
              <span style={{ fontSize: 13 }}>{p.icon}</span>
              {p.label}
              {active && (
                <div style={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: '#6366F1', marginLeft: 1,
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: pipeline count + status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          display: 'flex', gap: 4,
        }}>
          {['Core', 'Advanced', 'Quality', 'Ops'].map(cat => {
            const count = WORKFLOWS.filter(w => w.category === cat).length;
            const colors: Record<string, string> = {
              Core: '#6366F1', Advanced: '#F59E0B', Quality: '#10B981', Ops: '#EF4444',
            };
            return (
              <div key={cat} style={{
                background: colors[cat] + '15',
                border: `1px solid ${colors[cat]}30`,
                borderRadius: 20, padding: '2px 8px',
                fontSize: 9, fontWeight: 700, color: colors[cat],
                letterSpacing: '0.2px',
              }}>{count} {cat}</div>
            );
          })}
        </div>

        <div style={{ width: 1, height: 24, background: '#E2E8F0' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: '#10B981',
            boxShadow: '0 0 0 2px rgba(16,185,129,0.2)',
            animation: 'pulse 2s ease-in-out infinite',
          }} />
          <span style={{ fontSize: 11, color: '#10B981', fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}>
            Engine Online
          </span>
        </div>
      </div>
    </header>
  );
};
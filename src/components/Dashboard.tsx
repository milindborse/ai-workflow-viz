import React, { useState, useEffect } from 'react';

interface StoredExecutionStep {
  nodeId: string;
}

interface StoredExecutionRun {
  runId: string;
  workflowName: string;
  startedAt: string;
  status: 'running' | 'success' | 'failure' | 'paused';
  totalDurationMs: number;
  steps: StoredExecutionStep[];
}

const LOG_STORAGE_KEY = 'ai-flow-execution-runs';

function loadRuns(): StoredExecutionRun[] {
  try {
    const raw = localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const KPI: React.FC<{ label: string; value: string; sub: string; color: string; icon: string; delay: number }> = ({
  label, value, sub, color, icon, delay
}) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: 12,
      padding: '16px 18px',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(16px)',
      transition: 'all 0.4s ease',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: color,
        borderRadius: '12px 12px 0 0',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600, marginBottom: 6, letterSpacing: '0.2px' }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1 }}>{value}</div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{sub}</div>
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: color + '15',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20,
        }}>{icon}</div>
      </div>
    </div>
  );
};

const Bar: React.FC<{ h: number; color: string; label: string; delay: number }> = ({ h, color, label, delay }) => {
  const [height, setHeight] = useState(0);
  useEffect(() => { const t = setTimeout(() => setHeight(h), delay + 300); return () => clearTimeout(t); }, [h, delay]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
      <div style={{ fontSize: 10, color: '#94A3B8', fontFamily: 'Fira Code, monospace' }}>{h}%</div>
      <div style={{ width: '100%', height: 80, background: '#F1F5F9', borderRadius: 4, display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
        <div style={{
          width: '100%', height: `${height}%`, background: color,
          borderRadius: 4, transition: 'height 0.8s cubic-bezier(0.34,1.56,0.64,1)',
        }} />
      </div>
      <div style={{ fontSize: 9, color: '#94A3B8', textAlign: 'center' }}>{label}</div>
    </div>
  );
};

const sColor: Record<string, string> = { success: '#10B981', failure: '#EF4444' };
const sBg:    Record<string, string> = { success: '#ECFDF5', failure: '#FEF2F2' };

export const Dashboard: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const [time, setTime] = useState(new Date());
  const [runs, setRuns] = useState<StoredExecutionRun[]>(() => loadRuns());

  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const refresh = () => setRuns(loadRuns());
    const t = setInterval(refresh, 1500);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const totalRuns = runs.length;
  const successRuns = runs.filter(r => r.status === 'success').length;
  const successRate = totalRuns > 0 ? (successRuns / totalRuns) * 100 : 0;
  const avgDurationMs = totalRuns > 0
    ? runs.reduce((sum, r) => sum + (r.totalDurationMs || 0), 0) / totalRuns
    : 0;
  const uniqueWorkflowCount = new Set(runs.map(r => r.workflowName)).size;
  const uniqueNodeCount = new Set(runs.flatMap(r => (r.steps || []).map(s => s.nodeId))).size;

  const weekdayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekdayCounts: Record<string, number> = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  runs.forEach(run => {
    const day = new Date(run.startedAt).getDay();
    const key = weekdayOrder[(day + 6) % 7];
    weekdayCounts[key] = (weekdayCounts[key] || 0) + 1;
  });
  const maxDayRuns = Math.max(1, ...Object.values(weekdayCounts));
  const activityBars = weekdayOrder.map(day => ({
    l: day,
    h: Math.round((weekdayCounts[day] / maxDayRuns) * 100),
    c: day === 'Sun' || day === 'Sat' ? '#8B5CF6' : '#6366F1',
  }));

  const recent = [...runs]
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 8)
    .map(r => ({
      name: r.workflowName,
      status: r.status === 'success' ? 'success' : 'failure',
      duration: `${(r.totalDurationMs / 1000).toFixed(1)}s`,
      steps: `${r.steps?.length ?? 0}`,
      time: new Date(r.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));

  return (
    <div style={{ overflowY: 'auto', height: '100%' }}>
      <div style={{ animation: 'fadeUp 0.4s ease both', marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'Fira Code, monospace', marginBottom: 4 }}>
          {time.toLocaleString()}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.5px' }}>
          Mission Control
        </h1>
        <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
          AI Workflow Test Automation — Frontend MVP · RS-FE-01
        </p>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        <KPI label="Workflows" value={`${uniqueWorkflowCount}`} sub="Executed workflows" color="#6366F1" icon="⬡" delay={0} />
        <KPI label="Total Runs" value={`${totalRuns}`} sub="All stored executions" color="#8B5CF6" icon="▶" delay={80} />
        <KPI label="Success Rate" value={`${successRate.toFixed(1)}%`} sub="From stored runs" color="#10B981" icon="✓" delay={160} />
        <KPI label="Avg Duration" value={`${(avgDurationMs / 1000).toFixed(1)}s`} sub="Per workflow run" color="#F59E0B" icon="⏱" delay={240} />
        <KPI label="Active Nodes" value={`${uniqueNodeCount}`} sub="Seen in execution logs" color="#0EA5E9" icon="◉" delay={320} />
      </div>

      {/* Charts + Quick Launch */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        {/* Activity */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', animation: 'fadeUp 0.4s ease 0.15s both' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
            Execution Activity
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
            {activityBars.map((b, i) => <Bar key={i} h={b.h} color={b.c} label={b.l} delay={i * 60} />)}
          </div>
        </div>

        {/* Quick Launch */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', animation: 'fadeUp 0.4s ease 0.2s both' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif' }}>
            Quick Launch
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['LLM Chat Pipeline', 'RAG Retrieval Pipeline', 'AI Agent Loop'].map((name, i) => (
              <button key={i} onClick={() => onNavigate('studio')} style={{
                background: '#F8FAFF', border: '1px solid #E2E8F0',
                borderRadius: 8, padding: '10px 14px',
                display: 'flex', alignItems: 'center', gap: 10,
                cursor: 'pointer', textAlign: 'left',
                transition: 'all 0.15s', width: '100%',
              }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = '#EEF2FF'; el.style.borderColor = '#C7D2FE'; el.style.transform = 'translateX(4px)'; }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = '#F8FAFF'; el.style.borderColor = '#E2E8F0'; el.style.transform = 'translateX(0)'; }}
              >
                <span style={{ color: '#6366F1', fontSize: 16 }}>▶</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: '#94A3B8' }}>Open →</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent runs table */}
      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', animation: 'fadeUp 0.4s ease 0.25s both' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif' }}>
          Recent Executions
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Workflow', 'Status', 'Duration', 'Steps', 'Time'].map(h => (
                <th key={h} style={{
                  fontSize: 11, fontWeight: 600, color: '#64748B',
                  textAlign: 'left', padding: '6px 8px',
                  borderBottom: '1px solid #F1F5F9',
                  letterSpacing: '0.3px',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.map((r, i) => (
              <tr key={i}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F8FAFF'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                style={{ transition: 'background 0.15s' }}
              >
                <td style={{ padding: '8px', fontSize: 13, color: '#0F172A', fontWeight: 500 }}>{r.name}</td>
                <td style={{ padding: '8px' }}>
                  <span style={{
                    background: sBg[r.status], color: sColor[r.status],
                    borderRadius: 20, padding: '2px 10px',
                    fontSize: 11, fontWeight: 600,
                  }}>{r.status === 'success' ? '✓ Success' : '✕ Failed'}</span>
                </td>
                <td style={{ padding: '8px', fontSize: 12, color: '#6366F1', fontFamily: 'Fira Code, monospace', fontWeight: 500 }}>{r.duration}</td>
                <td style={{ padding: '8px', fontSize: 12, color: '#64748B', fontFamily: 'Fira Code, monospace' }}>{r.steps}</td>
                <td style={{ padding: '8px', fontSize: 11, color: '#94A3B8', fontFamily: 'Fira Code, monospace' }}>{r.time}</td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '14px 8px', fontSize: 12, color: '#64748B' }}>
                  No executions found yet. Run workflows in Studio to populate Dashboard data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

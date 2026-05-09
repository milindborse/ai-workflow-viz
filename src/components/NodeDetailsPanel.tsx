import React, { useState } from 'react';
import { WorkflowNodeData, ExecutionStep, NODE_CONFIG, STATUS_CONFIG } from '../data/workflowDefs';

interface NodeDetailsPanelProps {
  node: WorkflowNodeData | null;
  executionStep: ExecutionStep | null;
  onClose: () => void;
}

const Tab: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    background: active ? '#6366F1' : 'transparent',
    border: 'none',
    borderRadius: 6,
    padding: '5px 12px',
    color: active ? '#fff' : '#64748B',
    fontWeight: active ? 600 : 500,
    fontSize: 12,
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: 'Plus Jakarta Sans, sans-serif',
  }}>{label}</button>
);

const JsonBlock: React.FC<{ value: string }> = ({ value }) => {
  let pretty = value;
  try { pretty = JSON.stringify(JSON.parse(value), null, 2); } catch {}
  return (
    <pre style={{
      background: '#F8FAFF',
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      padding: '10px 12px',
      fontFamily: 'Fira Code, monospace',
      fontSize: 11,
      color: '#374151',
      overflowX: 'auto',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      lineHeight: 1.6,
    }}>{pretty}</pre>
  );
};

export const NodeDetailsPanel: React.FC<NodeDetailsPanelProps> = ({ node, executionStep, onClose }) => {
  const [tab, setTab] = useState<'info' | 'io' | 'logs' | 'meta'>('info');

  if (!node) return (
    <div style={{
      width: 300, background: '#FFFFFF',
      borderLeft: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 12, color: '#94A3B8', padding: 24,
    }}>
      <div style={{ fontSize: 40 }}>🖱️</div>
      <div style={{ fontSize: 13, fontWeight: 500, textAlign: 'center', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
        Click any node to inspect its details
      </div>
    </div>
  );

  const cfg = NODE_CONFIG[node.type];
  const sCfg = executionStep ? STATUS_CONFIG[executionStep.status] : STATUS_CONFIG['idle'];

  return (
    <div style={{
      width: 300, background: '#FFFFFF',
      borderLeft: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      animation: 'slideRight 0.25s ease both',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px',
        borderBottom: '1px solid #E2E8F0',
        background: cfg.bg,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>{cfg.icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: cfg.color, fontFamily: 'Space Grotesk, sans-serif' }}>
                {node.label}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {cfg.label} Node
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(0,0,0,0.06)', border: 'none', borderRadius: 6,
            width: 24, height: 24, cursor: 'pointer', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B',
          }}>✕</button>
        </div>
        {/* Status */}
        {executionStep && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              background: sCfg.bg, borderRadius: 20,
              padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: sCfg.dot }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: sCfg.color }}>{sCfg.label}</span>
            </div>
            <span style={{ fontSize: 11, color: '#64748B', fontFamily: 'Fira Code, monospace' }}>
              ⏱ {executionStep.durationMs}ms
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, padding: '8px 12px', borderBottom: '1px solid #E2E8F0', background: '#FAFAFA' }}>
        <Tab label="Info" active={tab === 'info'} onClick={() => setTab('info')} />
        <Tab label="I/O" active={tab === 'io'} onClick={() => setTab('io')} />
        {executionStep && <Tab label="Logs" active={tab === 'logs'} onClick={() => setTab('logs')} />}
        <Tab label="Meta" active={tab === 'meta'} onClick={() => setTab('meta')} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>

        {tab === 'info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</div>
              <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.6, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {node.description}
              </p>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Node Type</div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: cfg.bg, border: `1px solid ${cfg.border}`,
                borderRadius: 6, padding: '4px 10px',
              }}>
                <span style={{ fontSize: 14 }}>{cfg.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: cfg.color }}>{cfg.label}</span>
              </div>
            </div>
            {executionStep && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Execution Time</div>
                <div style={{
                  fontFamily: 'Fira Code, monospace', fontSize: 20, fontWeight: 500,
                  color: executionStep.status === 'failure' ? '#EF4444' : '#6366F1',
                }}>{executionStep.durationMs}<span style={{ fontSize: 12, color: '#94A3B8' }}>ms</span></div>
              </div>
            )}
          </div>
        )}

        {tab === 'io' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                📥 Input {!executionStep && <span style={{ color: '#94A3B8', fontSize: 10 }}>(simulated)</span>}
              </div>
              <JsonBlock value={executionStep?.input ?? node.simulatedInput} />
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                📤 Output {!executionStep && <span style={{ color: '#94A3B8', fontSize: 10 }}>(simulated)</span>}
              </div>
              {executionStep ? (
                <JsonBlock value={executionStep.output} />
              ) : (
                <div style={{
                  background: '#F8FAFF', border: '1px dashed #E2E8F0',
                  borderRadius: 8, padding: '20px 12px',
                  textAlign: 'center', color: '#94A3B8', fontSize: 12,
                }}>Run workflow to see live output</div>
              )}
            </div>
          </div>
        )}

        {tab === 'logs' && executionStep && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {executionStep.logLines.map((line, i) => (
              <div key={i} style={{
                fontFamily: 'Fira Code, monospace',
                fontSize: 11, lineHeight: 1.6,
                color: line.includes('❌') || line.includes('⚠️') ? '#EF4444'
                  : line.includes('✅') ? '#059669'
                  : line.includes('▶') ? '#6366F1'
                  : '#374151',
                padding: '3px 0',
                borderBottom: i < executionStep.logLines.length - 1 ? '1px solid #F1F5F9' : 'none',
                animation: `fadeUp 0.3s ease ${i * 60}ms both`,
              }}>{line}</div>
            ))}
          </div>
        )}

        {tab === 'meta' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(node.metadata).map(([k, v]) => (
              <div key={k} style={{
                background: '#F8FAFF', border: '1px solid #E2E8F0',
                borderRadius: 8, padding: '8px 12px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{k}</span>
                <span style={{
                  fontSize: 12, color: '#0F172A', fontWeight: 600,
                  fontFamily: 'Fira Code, monospace',
                  background: '#E2E8F0', padding: '2px 8px', borderRadius: 4,
                }}>{v}</span>
              </div>
            ))}
            <div style={{
              background: '#F8FAFF', border: '1px solid #E2E8F0',
              borderRadius: 8, padding: '8px 12px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>Failure rate</span>
              <span style={{
                fontSize: 12, fontWeight: 600, fontFamily: 'Fira Code, monospace',
                color: node.failureRate > 0.05 ? '#EF4444' : '#059669',
                background: node.failureRate > 0.05 ? '#FEF2F2' : '#ECFDF5',
                padding: '2px 8px', borderRadius: 4,
              }}>{(node.failureRate * 100).toFixed(0)}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

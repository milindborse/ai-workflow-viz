import React, { useState } from 'react';
import { ExecutionRun, STATUS_CONFIG } from '../data/workflowDefs';

interface VersionCompareProps {
  runs: ExecutionRun[];
  onClose: () => void;
}

export const VersionCompare: React.FC<VersionCompareProps> = ({ runs, onClose }) => {
  const [runA, setRunA] = useState<string>(runs[0]?.runId ?? '');
  const [runB, setRunB] = useState<string>(runs[1]?.runId ?? '');

  const rA = runs.find(r => r.runId === runA);
  const rB = runs.find(r => r.runId === runB);

  const diffTime = rA && rB ? rB.totalDurationMs - rA.totalDurationMs : null;
  const diffSteps = rA && rB ? rB.steps.length - rA.steps.length : null;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.4)',
      zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.2s ease both',
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: 16,
        width: 720, maxHeight: '80vh',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column',
        animation: 'fadeUp 0.25s ease both',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>🔥</span>
            <span style={{ fontWeight: 700, fontSize: 16, fontFamily: 'Space Grotesk, sans-serif', color: '#0F172A' }}>
              Version Comparison
            </span>
          </div>
          <button onClick={onClose} style={{
            background: '#F1F5F9', border: 'none', borderRadius: 8,
            width: 28, height: 28, cursor: 'pointer', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B',
          }}>✕</button>
        </div>

        <div style={{ padding: '16px 20px', flex: 1, overflowY: 'auto' }}>
          {runs.length < 2 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#94A3B8' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Run the workflow at least twice to compare versions</div>
            </div>
          ) : (
            <>
              {/* Selectors */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: 12, marginBottom: 20, alignItems: 'center' }}>
                <select value={runA} onChange={e => setRunA(e.target.value)} style={{
                  border: '2px solid #6366F1', borderRadius: 8, padding: '8px 12px',
                  fontSize: 12, color: '#0F172A', fontFamily: 'Fira Code, monospace',
                  background: '#EEF2FF', outline: 'none', cursor: 'pointer',
                }}>
                  {runs.map(r => (
                    <option key={r.runId} value={r.runId}>
                      Run #{runs.indexOf(r) + 1} — {r.status} — {r.totalDurationMs}ms
                    </option>
                  ))}
                </select>
                <div style={{ textAlign: 'center', fontSize: 18, color: '#6366F1', fontWeight: 700 }}>VS</div>
                <select value={runB} onChange={e => setRunB(e.target.value)} style={{
                  border: '2px solid #8B5CF6', borderRadius: 8, padding: '8px 12px',
                  fontSize: 12, color: '#0F172A', fontFamily: 'Fira Code, monospace',
                  background: '#F5F3FF', outline: 'none', cursor: 'pointer',
                }}>
                  {runs.map(r => (
                    <option key={r.runId} value={r.runId}>
                      Run #{runs.indexOf(r) + 1} — {r.status} — {r.totalDurationMs}ms
                    </option>
                  ))}
                </select>
              </div>

              {rA && rB && (
                <>
                  {/* Summary diff */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
                    {[
                      {
                        label: 'Total Duration',
                        a: `${rA.totalDurationMs}ms`, b: `${rB.totalDurationMs}ms`,
                        diff: diffTime,
                        unit: 'ms',
                        color: diffTime === null ? '#6366F1' : diffTime > 0 ? '#EF4444' : '#10B981',
                      },
                      {
                        label: 'Steps Completed',
                        a: String(rA.steps.length), b: String(rB.steps.length),
                        diff: diffSteps,
                        unit: '',
                        color: '#6366F1',
                      },
                      {
                        label: 'Outcome',
                        a: rA.status, b: rB.status,
                        diff: null,
                        unit: '',
                        color: rA.status === rB.status ? '#10B981' : '#F59E0B',
                      },
                    ].map((item, i) => (
                      <div key={i} style={{
                        background: '#F8FAFF', border: '1px solid #E2E8F0',
                        borderRadius: 10, padding: '12px 14px',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {item.label}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                          <div>
                            <div style={{ fontSize: 11, color: '#64748B', marginBottom: 2 }}>Run A</div>
                            <div style={{ fontFamily: 'Fira Code, monospace', fontSize: 14, fontWeight: 600, color: '#6366F1' }}>{item.a}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: '#64748B', marginBottom: 2 }}>Run B</div>
                            <div style={{ fontFamily: 'Fira Code, monospace', fontSize: 14, fontWeight: 600, color: '#8B5CF6' }}>{item.b}</div>
                          </div>
                          {item.diff !== null && (
                            <div style={{
                              background: item.color + '15',
                              border: `1px solid ${item.color}40`,
                              borderRadius: 6, padding: '4px 8px',
                              fontFamily: 'Fira Code, monospace', fontSize: 12,
                              fontWeight: 700, color: item.color,
                            }}>
                              {item.diff > 0 ? '+' : ''}{item.diff}{item.unit}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Step-by-step comparison */}
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 10, fontFamily: 'Space Grotesk, sans-serif' }}>
                    Step-by-Step Breakdown
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {rA.steps.map((sA, i) => {
                      const sB = rB.steps.find(s => s.nodeId === sA.nodeId);
                      const timeDiff = sB ? sB.durationMs - sA.durationMs : null;
                      return (
                        <div key={i} style={{
                          display: 'grid', gridTemplateColumns: '1fr 1fr 80px',
                          gap: 8, alignItems: 'center',
                          background: '#FAFAFA', border: '1px solid #E2E8F0',
                          borderRadius: 8, padding: '8px 12px',
                        }}>
                          <div style={{ fontSize: 12 }}>
                            <span style={{ fontWeight: 600, color: '#0F172A' }}>{sA.nodeLabel}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                              <div style={{
                                width: 6, height: 6, borderRadius: '50%',
                                background: STATUS_CONFIG[sA.status].dot,
                              }} />
                              <span style={{ fontSize: 10, color: STATUS_CONFIG[sA.status].color, fontFamily: 'Fira Code, monospace' }}>
                                {sA.durationMs}ms
                              </span>
                            </div>
                          </div>
                          <div style={{ fontSize: 12 }}>
                            {sB ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <div style={{
                                  width: 6, height: 6, borderRadius: '50%',
                                  background: STATUS_CONFIG[sB.status].dot,
                                }} />
                                <span style={{ fontSize: 10, color: STATUS_CONFIG[sB.status].color, fontFamily: 'Fira Code, monospace' }}>
                                  {sB.durationMs}ms
                                </span>
                              </div>
                            ) : <span style={{ fontSize: 10, color: '#94A3B8' }}>Not executed</span>}
                          </div>
                          {timeDiff !== null && (
                            <div style={{
                              fontSize: 11, fontFamily: 'Fira Code, monospace', fontWeight: 700,
                              color: timeDiff > 50 ? '#EF4444' : timeDiff < -50 ? '#10B981' : '#6366F1',
                              textAlign: 'right',
                            }}>
                              {timeDiff > 0 ? '+' : ''}{timeDiff}ms
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

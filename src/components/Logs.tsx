import React, { useMemo, useState } from 'react';

interface StoredExecutionStep {
  nodeId: string;
  nodeLabel: string;
  status: 'idle' | 'running' | 'success' | 'failure';
  durationMs: number;
  timestamp: string;
  logLines: string[];
}

interface StoredExecutionRun {
  runId: string;
  workflowName: string;
  startedAt: string;
  finishedAt?: string;
  status: 'running' | 'success' | 'failure' | 'paused';
  totalDurationMs: number;
  steps: StoredExecutionStep[];
}

const LOG_STORAGE_KEY = 'ai-flow-execution-runs';

function loadStoredRuns(): StoredExecutionRun[] {
  try {
    const raw = localStorage.getItem(LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const STATUS_STYLES = {
  success: { bg: '#ECFDF5', border: '#86EFAC', color: '#059669', dot: '#10B981', label: '✓ Success' },
  failure: { bg: '#FEF2F2', border: '#FCA5A5', color: '#DC2626', dot: '#EF4444', label: '✕ Failed' },
  running: { bg: '#FFFBEB', border: '#FCD34D', color: '#D97706', dot: '#F59E0B', label: '⟳ Running' },
  paused:  { bg: '#EEF2FF', border: '#C7D2FE', color: '#4F46E5', dot: '#6366F1', label: '⏸ Paused' },
};

const LOG_LINE_COLOR = (line: string) => {
  if (line.includes('❌') || line.includes('⚠️') || line.includes('Error')) return '#DC2626';
  if (line.includes('✅')) return '#059669';
  if (line.includes('▶')) return '#6366F1';
  if (line.includes('📥') || line.includes('📤')) return '#0369A1';
  return '#374151';
};

export const Logs: React.FC = () => {
  const [runs, setRuns] = useState<StoredExecutionRun[]>(() => loadStoredRuns());
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [expandedStepIdx, setExpandedStepIdx] = useState<Record<string, number | null>>({});
  const [filter, setFilter] = useState<'all' | 'success' | 'failure'>('all');

  const sortedRuns = useMemo(
    () => [...runs]
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .filter(r => filter === 'all' || r.status === filter),
    [runs, filter]
  );

  const clearLogs = () => {
    localStorage.removeItem(LOG_STORAGE_KEY);
    setRuns([]);
    setExpandedRunId(null);
  };

  const successCount = runs.filter(r => r.status === 'success').length;
  const failCount = runs.filter(r => r.status === 'failure').length;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: '#F8FAFF',
    }}>
      {/* Header bar */}
      <div style={{
        background: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        padding: '16px 24px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.5px' }}>
              Execution Logs
            </h1>
            <p style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              {runs.length} runs stored · click any run to expand
            </p>
          </div>
          <button
            onClick={clearLogs}
            disabled={runs.length === 0}
            style={{
              background: runs.length === 0 ? '#F1F5F9' : '#FEE2E2',
              border: `1px solid ${runs.length === 0 ? '#E2E8F0' : '#FCA5A5'}`,
              borderRadius: 8,
              padding: '8px 14px',
              color: runs.length === 0 ? '#94A3B8' : '#B91C1C',
              fontSize: 12,
              fontWeight: 600,
              cursor: runs.length === 0 ? 'not-allowed' : 'pointer',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              display: 'flex', alignItems: 'center', gap: 5,
            }}
          >
            🗑 Clear All Logs
          </button>
        </div>

        {/* Stats + Filter row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Stats */}
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ background: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700, color: '#4F46E5' }}>
              {runs.length} total
            </div>
            <div style={{ background: '#ECFDF5', border: '1px solid #86EFAC', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700, color: '#059669' }}>
              ✓ {successCount} passed
            </div>
            {failCount > 0 && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700, color: '#DC2626' }}>
                ✕ {failCount} failed
              </div>
            )}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            {(['all', 'success', 'failure'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                background: filter === f ? '#6366F1' : 'transparent',
                border: `1px solid ${filter === f ? '#6366F1' : '#E2E8F0'}`,
                borderRadius: 6, padding: '4px 12px',
                color: filter === f ? '#fff' : '#64748B',
                fontWeight: 600, fontSize: 11, cursor: 'pointer',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                transition: 'all 0.15s',
                textTransform: 'capitalize',
              }}>
                {f === 'all' ? 'All' : f === 'success' ? '✓ Passed' : '✕ Failed'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Runs list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sortedRuns.length === 0 && (
          <div style={{
            background: '#FFFFFF',
            border: '1.5px dashed #CBD5E1',
            borderRadius: 14,
            padding: '48px 24px',
            textAlign: 'center',
            color: '#64748B',
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 6, fontFamily: 'Space Grotesk, sans-serif' }}>
              {filter !== 'all' ? `No ${filter} runs found` : 'No logs yet'}
            </div>
            <div style={{ fontSize: 13, color: '#64748B' }}>
              Run any workflow in Studio to see execution logs here
            </div>
          </div>
        )}

        {sortedRuns.map((run, runIdx) => {
          const expanded = expandedRunId === run.runId;
          const ss = STATUS_STYLES[run.status] ?? STATUS_STYLES.success;
          const totalSteps = run.steps.length;
          const passedSteps = run.steps.filter(s => s.status === 'success').length;

          return (
            <div key={run.runId} style={{
              background: '#FFFFFF',
              border: `1.5px solid ${expanded ? '#C7D2FE' : '#E2E8F0'}`,
              borderRadius: 14,
              overflow: 'hidden',
              boxShadow: expanded ? '0 4px 16px rgba(99,102,241,0.1)' : '0 1px 4px rgba(0,0,0,0.05)',
              transition: 'all 0.2s',
              animation: `fadeUp 0.3s ease ${runIdx * 40}ms both`,
            }}>
              {/* Run header */}
              <button
                onClick={() => {
                  setExpandedRunId(prev => prev === run.runId ? null : run.runId);
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: expanded ? '#F8FAFF' : '#FAFAFA',
                  padding: '14px 18px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  transition: 'background 0.15s',
                }}
              >
                {/* Status dot */}
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: ss.dot, flexShrink: 0,
                  boxShadow: `0 0 0 3px ${ss.dot}25`,
                }} />

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{
                      fontSize: 14, fontWeight: 700, color: '#0F172A',
                      fontFamily: 'Space Grotesk, sans-serif',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{run.workflowName}</span>
                    <span style={{
                      background: ss.bg, border: `1px solid ${ss.border}`,
                      color: ss.color, borderRadius: 20, padding: '1px 8px',
                      fontSize: 10, fontWeight: 700, flexShrink: 0,
                    }}>{ss.label}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, color: '#64748B', fontFamily: 'Fira Code, monospace' }}>
                      🕐 {new Date(run.startedAt).toLocaleString()}
                    </span>
                    <span style={{ fontSize: 11, color: '#6366F1', fontFamily: 'Fira Code, monospace', fontWeight: 600 }}>
                      ⏱ {run.totalDurationMs}ms
                    </span>
                    <span style={{ fontSize: 11, color: '#64748B', fontFamily: 'Fira Code, monospace' }}>
                      📋 {passedSteps}/{totalSteps} steps passed
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ width: 80, flexShrink: 0 }}>
                  <div style={{ height: 4, background: '#F1F5F9', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${totalSteps > 0 ? (passedSteps / totalSteps) * 100 : 0}%`,
                      background: run.status === 'success' ? '#10B981' : '#EF4444',
                      borderRadius: 2,
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: 9, color: '#94A3B8', marginTop: 2, textAlign: 'right' }}>
                    {totalSteps > 0 ? Math.round((passedSteps / totalSteps) * 100) : 0}%
                  </div>
                </div>

                <span style={{ fontSize: 16, color: '#94A3B8', flexShrink: 0 }}>
                  {expanded ? '▲' : '▼'}
                </span>
              </button>

              {/* Expanded: steps */}
              {expanded && (
                <div style={{ padding: '0 18px 16px', background: '#FFFFFF' }}>
                  <div style={{
                    borderTop: '1px solid #F1F5F9',
                    paddingTop: 14,
                    display: 'flex', flexDirection: 'column', gap: 10,
                  }}>
                    {run.steps.map((step, stepIdx) => {
                      const stepKey = `${run.runId}-${stepIdx}`;
                      const stepExpanded = expandedStepIdx[stepKey] === stepIdx;
                      const stepSS = STATUS_STYLES[step.status] ?? STATUS_STYLES.success;

                      return (
                        <div key={stepKey} style={{
                          border: `1.5px solid ${stepExpanded ? stepSS.border : '#E2E8F0'}`,
                          borderRadius: 10,
                          overflow: 'hidden',
                          transition: 'border-color 0.15s',
                          animation: `fadeUp 0.25s ease ${stepIdx * 30}ms both`,
                        }}>
                          {/* Step header */}
                          <button
                            onClick={() => setExpandedStepIdx(prev => ({
                              ...prev,
                              [stepKey]: prev[stepKey] === stepIdx ? null : stepIdx,
                            }))}
                            style={{
                              width: '100%', border: 'none',
                              background: stepExpanded ? stepSS.bg : '#FAFAFA',
                              padding: '10px 14px',
                              display: 'flex', alignItems: 'center', gap: 10,
                              cursor: 'pointer', textAlign: 'left',
                              transition: 'background 0.15s',
                            }}
                          >
                            <div style={{
                              width: 24, height: 24, borderRadius: '50%',
                              background: stepSS.bg, border: `1.5px solid ${stepSS.border}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 11, fontWeight: 700, color: stepSS.color, flexShrink: 0,
                            }}>{stepIdx + 1}</div>

                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
                                {step.nodeLabel}
                              </span>
                              <span style={{
                                marginLeft: 8, background: stepSS.bg, border: `1px solid ${stepSS.border}`,
                                color: stepSS.color, borderRadius: 20, padding: '1px 7px',
                                fontSize: 10, fontWeight: 700,
                              }}>{stepSS.label}</span>
                            </div>

                            <span style={{ fontSize: 12, color: '#6366F1', fontFamily: 'Fira Code, monospace', fontWeight: 600, flexShrink: 0 }}>
                              {step.durationMs}ms
                            </span>
                            <span style={{ fontSize: 14, color: '#94A3B8', flexShrink: 0 }}>
                              {stepExpanded ? '▲' : '▼'}
                            </span>
                          </button>

                          {/* Step log lines */}
                          {stepExpanded && (
                            <div style={{
                              padding: '12px 16px',
                              background: '#0F172A',
                              borderTop: `1px solid ${stepSS.border}`,
                            }}>
                              {/* Timestamp */}
                              <div style={{
                                marginBottom: 8, fontSize: 10,
                                color: '#475569', fontFamily: 'Fira Code, monospace',
                                borderBottom: '1px solid #1E293B', paddingBottom: 6,
                              }}>
                                {new Date(step.timestamp).toLocaleString()} · {step.status.toUpperCase()} · {step.durationMs}ms
                              </div>

                              {step.logLines.map((line, j) => (
                                <div key={j} style={{
                                  fontFamily: 'Fira Code, monospace',
                                  fontSize: 11.5,
                                  lineHeight: 1.8,
                                  padding: '2px 0',
                                  color: line.includes('❌') || line.includes('⚠️') || line.includes('Error') ? '#F87171'
                                    : line.includes('✅') ? '#34D399'
                                    : line.includes('▶') ? '#818CF8'
                                    : line.includes('📥') || line.includes('📤') ? '#38BDF8'
                                    : '#CBD5E1',
                                  borderBottom: j < step.logLines.length - 1 ? '1px solid #1E293B' : 'none',
                                  animation: `fadeUp 0.2s ease ${j * 30}ms both`,
                                }}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
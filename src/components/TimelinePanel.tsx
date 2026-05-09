import React, { useRef, useEffect } from 'react';
import { ExecutionStep, ExecutionRun, NODE_CONFIG, STATUS_CONFIG } from '../data/workflowDefs';

interface TimelinePanelProps {
  steps: ExecutionStep[];
  activeNodeId: string | null;
  run: ExecutionRun | null;
  onExportLogs: () => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({ steps, activeNodeId, run, onExportLogs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [steps.length]);

  const totalMs = steps.reduce((a, s) => a + s.durationMs, 0);
  const successCount = steps.filter(s => s.status === 'success').length;
  const failCount = steps.filter(s => s.status === 'failure').length;

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#FFFFFF',
      borderTop: '1px solid #E2E8F0',
    }}>
      {/* Header */}
      <div style={{
        padding: '8px 16px',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: '#FAFAFA',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>📜</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
            Execution Timeline
          </span>
        </div>

        {/* Stats */}
        {steps.length > 0 && (
          <>
            <div style={{
              background: '#ECFDF5', border: '1px solid #86EFAC',
              borderRadius: 20, padding: '2px 10px',
              fontSize: 11, fontWeight: 600, color: '#059669',
            }}>✓ {successCount} passed</div>
            {failCount > 0 && (
              <div style={{
                background: '#FEF2F2', border: '1px solid #FCA5A5',
                borderRadius: 20, padding: '2px 10px',
                fontSize: 11, fontWeight: 600, color: '#DC2626',
              }}>✕ {failCount} failed</div>
            )}
            <div style={{
              background: '#EEF2FF', border: '1px solid #C7D2FE',
              borderRadius: 20, padding: '2px 10px',
              fontSize: 11, fontWeight: 600, color: '#4F46E5',
              fontFamily: 'Fira Code, monospace',
            }}>⏱ {totalMs}ms total</div>
          </>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <button onClick={onExportLogs} disabled={steps.length === 0} style={{
            background: steps.length > 0 ? '#EEF2FF' : '#F1F5F9',
            border: `1px solid ${steps.length > 0 ? '#C7D2FE' : '#E2E8F0'}`,
            borderRadius: 6, padding: '4px 10px',
            fontSize: 11, fontWeight: 600,
            color: steps.length > 0 ? '#4F46E5' : '#94A3B8',
            cursor: steps.length > 0 ? 'pointer' : 'default',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>⬇ Export Logs</button>
        </div>
      </div>

      {/* Timeline body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 16px' }}>
        {steps.length === 0 && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            height: '100%', color: '#94A3B8', gap: 8,
          }}>
            <span style={{ fontSize: 28 }}>▶</span>
            <span style={{ fontSize: 12, fontWeight: 500, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Run the workflow to see step-by-step execution logs
            </span>
          </div>
        )}

        {steps.map((step, i) => {
          const cfg = NODE_CONFIG[step.nodeType];
          const sCfg = STATUS_CONFIG[step.status];
          const isLast = i === steps.length - 1;
          const isActive = step.nodeId === activeNodeId;

          return (
            <div key={`${step.nodeId}-${i}`} style={{
              display: 'flex', gap: 12,
              marginBottom: 2,
              animation: `fadeUp 0.3s ease ${i * 40}ms both`,
            }}>
              {/* Timeline line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                <div style={{
                  width: 28, height: 28,
                  borderRadius: '50%',
                  background: sCfg.bg,
                  border: `2px solid ${sCfg.dot}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13,
                  boxShadow: isActive ? `0 0 0 4px ${sCfg.dot}30` : 'none',
                  transition: 'all 0.3s',
                  flexShrink: 0,
                }}>
                  {step.status === 'running' ? (
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
                  ) : step.status === 'success' ? '✓' : step.status === 'failure' ? '✕' : cfg.icon}
                </div>
                {!isLast && (
                  <div style={{
                    width: 2, flex: 1, minHeight: 8,
                    background: step.status === 'success' ? '#D1FAE5' : '#F1F5F9',
                    margin: '2px 0',
                  }} />
                )}
              </div>

              {/* Content */}
              <div style={{
                flex: 1,
                background: isActive ? cfg.bg : '#FAFAFA',
                border: `1px solid ${isActive ? cfg.border : '#E2E8F0'}`,
                borderRadius: 10,
                padding: '8px 12px',
                marginBottom: 6,
                transition: 'all 0.3s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12 }}>{cfg.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
                      Step {i + 1}: {step.nodeLabel}
                    </span>
                    <span style={{
                      fontSize: 10, fontWeight: 600,
                      background: sCfg.bg, color: sCfg.color,
                      borderRadius: 20, padding: '1px 7px',
                    }}>{sCfg.label}</span>
                  </div>
                  <span style={{
                    fontSize: 11, color: '#6366F1',
                    fontFamily: 'Fira Code, monospace', fontWeight: 500,
                  }}>{step.durationMs}ms</span>
                </div>

                {/* Log lines */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {step.logLines.map((line, j) => (
                    <div key={j} style={{
                      fontFamily: 'Fira Code, monospace',
                      fontSize: 10.5,
                      color: line.includes('❌') || line.includes('⚠️') ? '#DC2626'
                        : line.includes('✅') ? '#059669'
                        : line.includes('▶') ? '#6366F1'
                        : '#475569',
                      lineHeight: 1.7,
                      paddingLeft: 2,
                    }}>{line}</div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {/* Active node running indicator */}
        {activeNodeId && !steps.find(s => s.nodeId === activeNodeId) && (
          <div style={{ display: 'flex', gap: 12, animation: 'fadeUp 0.3s ease both' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: '#FFFBEB', border: '2px solid #F59E0B',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, flexShrink: 0,
            }}>
              <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
            </div>
            <div style={{
              flex: 1, background: '#FFFBEB',
              border: '1px solid #FCD34D',
              borderRadius: 10, padding: '8px 12px',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span style={{ fontSize: 12, color: '#D97706', fontWeight: 600, animation: 'pulse 1s ease-in-out infinite' }}>
                Processing...
              </span>
            </div>
          </div>
        )}

        {run?.status === 'success' && (
          <div style={{
            marginTop: 8,
            background: '#ECFDF5', border: '1px solid #86EFAC',
            borderRadius: 10, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8,
            animation: 'fadeUp 0.4s ease both',
          }}>
            <span style={{ fontSize: 16 }}>🎉</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>Workflow completed successfully</div>
              <div style={{ fontSize: 11, color: '#6EE7B7', fontFamily: 'Fira Code, monospace' }}>
                {steps.length} steps · {totalMs}ms total · {new Date(run.finishedAt!).toLocaleTimeString()}
              </div>
            </div>
          </div>
        )}

        {run?.status === 'failure' && (
          <div style={{
            marginTop: 8,
            background: '#FEF2F2', border: '1px solid #FCA5A5',
            borderRadius: 10, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8,
            animation: 'fadeUp 0.4s ease both',
          }}>
            <span style={{ fontSize: 16 }}>💥</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#DC2626' }}>Workflow failed</div>
              <div style={{ fontSize: 11, color: '#FCA5A5', fontFamily: 'Fira Code, monospace' }}>
                Failed at step {steps.length} · {totalMs}ms elapsed
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};

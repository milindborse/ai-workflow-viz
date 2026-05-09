import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  Node, Edge, Background, Controls, MiniMap,
  useNodesState, useEdgesState,
  MarkerType, BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { CustomNode } from './CustomNode';
import { NodeDetailsPanel } from './NodeDetailsPanel';
import { TimelinePanel } from './TimelinePanel';
import { VersionCompare } from './VersionCompare';
import {
  WORKFLOWS, WorkflowDef, WorkflowNodeData, NodeStatus,
  ExecutionStep, ExecutionRun, NODE_CONFIG,
} from '../data/workflowDefs';
import { runSimulation, abortSimulation } from '../engine/simulator';

const NODE_TYPES = { custom: CustomNode };
const LOG_STORAGE_KEY = 'ai-flow-execution-runs';
const MAX_STORED_RUNS = 100;

// ── Layout engine ─────────────────────────────────────────────────────────────

function buildNodesLayout(wf: WorkflowDef): Record<string, { x: number; y: number }> {
  // Build adjacency for DAG layering
  const inDeg: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  wf.nodes.forEach(n => { inDeg[n.id] = 0; adj[n.id] = []; });
  wf.edges.forEach(e => {
    adj[e.source].push(e.target);
    inDeg[e.target] = (inDeg[e.target] || 0) + 1;
  });

  // BFS layers
  const layers: string[][] = [];
  const queue = wf.nodes.filter(n => inDeg[n.id] === 0).map(n => n.id);
  const layerOf: Record<string, number> = {};
  queue.forEach(id => { layerOf[id] = 0; });

  let idx = 0;
  while (idx < queue.length) {
    const cur = queue[idx++];
    const layer = layerOf[cur];
    if (!layers[layer]) layers[layer] = [];
    layers[layer].push(cur);
    adj[cur].forEach(nxt => {
      const newLayer = layer + 1;
      if (layerOf[nxt] === undefined || layerOf[nxt] < newLayer) {
        layerOf[nxt] = newLayer;
      }
      inDeg[nxt]--;
      if (inDeg[nxt] === 0) {
        queue.push(nxt);
      }
    });
  }

  // Nodes not reached
  wf.nodes.forEach(n => {
    if (layerOf[n.id] === undefined) {
      layerOf[n.id] = layers.length;
      if (!layers[layers.length]) layers.push([]);
      layers[layers.length - 1].push(n.id);
    }
  });

  const H_SPACING = 280;
  const V_SPACING = 160;
  const positions: Record<string, { x: number; y: number }> = {};

  layers.forEach((layer, li) => {
    const totalH = (layer.length - 1) * V_SPACING;
    layer.forEach((id, ni) => {
      positions[id] = {
        x: li * H_SPACING + 60,
        y: ni * V_SPACING - totalH / 2 + 300,
      };
    });
  });

  return positions;
}

function buildNodes(
  wf: WorkflowDef,
  statuses: Record<string, NodeStatus>,
  selectedId: string | null,
  onClickNode: (id: string) => void
): Node[] {
  const positions = buildNodesLayout(wf);
  return wf.nodes.map(n => ({
    id: n.id,
    type: 'custom',
    position: positions[n.id] ?? { x: 60, y: 60 },
    data: {
      label: n.label,
      type: n.type,
      status: statuses[n.id] ?? 'idle',
      selected: selectedId === n.id,
      onClick: () => onClickNode(n.id),
    },
  }));
}

function buildEdges(wf: WorkflowDef, activeEdges: Set<string>): Edge[] {
  return wf.edges.map(e => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    labelStyle: { fontSize: 10, fill: '#64748B', fontFamily: 'Fira Code, monospace' },
    labelBgStyle: { fill: '#F8FAFF', fillOpacity: 0.9 },
    animated: activeEdges.has(e.id),
    style: {
      stroke: activeEdges.has(e.id) ? '#6366F1' : '#94A3B8',
      strokeWidth: activeEdges.has(e.id) ? 2.5 : 1.5,
    },
    markerEnd: { type: MarkerType.ArrowClosed, color: activeEdges.has(e.id) ? '#6366F1' : '#94A3B8' },
  }));
}

// ── Category badge ─────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  Core:     { bg: '#EEF2FF', color: '#4F46E5', border: '#C7D2FE' },
  Advanced: { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
  Quality:  { bg: '#ECFDF5', color: '#065F46', border: '#86EFAC' },
  Ops:      { bg: '#FFF1F2', color: '#BE123C', border: '#FDA4AF' },
};

// ── RealWorldPanel ─────────────────────────────────────────────────────────────

const RealWorldPanel: React.FC<{ wf: WorkflowDef; onClose: () => void }> = ({ wf, onClose }) => {
  const ex = wf.realWorldExample;
  return (
    <div style={{
      position: 'absolute', top: 12, left: 12, zIndex: 20,
      width: 340, maxHeight: 'calc(100% - 24px)',
      background: '#FFFFFF',
      border: '1.5px solid #C7D2FE',
      borderRadius: 14,
      boxShadow: '0 8px 32px rgba(99,102,241,0.15)',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      animation: 'fadeUp 0.25s ease both',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px', background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)',
        borderBottom: '1px solid #E0E7FF',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#6366F1', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 4 }}>
              🌍 Real-World Example
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1.3 }}>
              {ex.title}
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(0,0,0,0.06)', border: 'none', borderRadius: 6,
            width: 24, height: 24, cursor: 'pointer', fontSize: 13, color: '#64748B',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>✕</button>
        </div>
        <p style={{ fontSize: 12, color: '#4B5563', marginTop: 8, lineHeight: 1.55 }}>{ex.scenario}</p>
        <div style={{
          marginTop: 8, background: '#EEF2FF', border: '1px solid #C7D2FE',
          borderRadius: 8, padding: '6px 10px',
          fontSize: 11, color: '#4F46E5', fontWeight: 600,
        }}>
          🎯 Goal: {ex.userGoal}
        </div>
      </div>

      {/* Steps */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 10 }}>
          How it flows step-by-step
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ex.steps.map((step, i) => (
            <div key={i} style={{
              background: '#F8FAFF', border: '1px solid #E2E8F0',
              borderRadius: 10, padding: '10px 12px',
              animation: `fadeUp 0.3s ease ${i * 40}ms both`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: '#EEF2FF', border: '1.5px solid #C7D2FE',
                  color: '#4F46E5', fontWeight: 700, fontSize: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>{i + 1}</div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>
                  {step.node}
                </span>
              </div>
              <p style={{ fontSize: 11, color: '#4B5563', marginBottom: 6, lineHeight: 1.5 }}>{step.what}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <div style={{ background: '#FEF3C7', borderRadius: 6, padding: '4px 7px' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: '#92400E', letterSpacing: '0.3px', marginBottom: 2 }}>IN</div>
                  <div style={{ fontSize: 10, color: '#78350F', fontFamily: 'Fira Code, monospace', wordBreak: 'break-word' }}>{step.input}</div>
                </div>
                <div style={{ background: '#ECFDF5', borderRadius: 6, padding: '4px 7px' }}>
                  <div style={{ fontSize: 9, fontWeight: 700, color: '#065F46', letterSpacing: '0.3px', marginBottom: 2 }}>OUT</div>
                  <div style={{ fontSize: 10, color: '#065F46', fontFamily: 'Fira Code, monospace', wordBreak: 'break-word' }}>{step.output}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Result */}
        <div style={{
          marginTop: 12, background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)',
          border: '1.5px solid #6EE7B7', borderRadius: 10, padding: '12px 14px',
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#065F46', letterSpacing: '0.5px', marginBottom: 4, textTransform: 'uppercase' }}>
            🎉 Final Result
          </div>
          <p style={{ fontSize: 12, color: '#065F46', lineHeight: 1.6 }}>{ex.finalResult}</p>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────

export const WorkflowStudio: React.FC = () => {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(WORKFLOWS[0].id);
  const wf = WORKFLOWS.find(w => w.id === selectedWorkflowId)!;

  const [statuses, setStatuses] = useState<Record<string, NodeStatus>>({});
  const [activeEdges, setActiveEdges] = useState<Set<string>>(new Set());
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<ExecutionStep[]>([]);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [currentRun, setCurrentRun] = useState<ExecutionRun | null>(null);
  const [allRuns, setAllRuns] = useState<ExecutionRun[]>([]);
  const [execState, setExecState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [speed, setSpeed] = useState(1);
  const [showCompare, setShowCompare] = useState(false);
  const [showRealWorld, setShowRealWorld] = useState(false);
  const [bottomH, setBottomH] = useState(220);
  const isPausedRef = useRef(false);
  const runCounterRef = useRef(0);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const handleNodeClick = useCallback((id: string) => {
    setSelectedNodeId(prev => prev === id ? null : id);
  }, []);

  useEffect(() => {
    setNodes(buildNodes(wf, statuses, selectedNodeId, handleNodeClick));
  }, [wf, statuses, selectedNodeId, handleNodeClick]);

  useEffect(() => {
    setEdges(buildEdges(wf, activeEdges));
  }, [wf, activeEdges]);

  useEffect(() => {
    if (activeNodeId) {
      const inEdges = new Set(wf.edges.filter(e => e.target === activeNodeId).map(e => e.id));
      setActiveEdges(inEdges);
    } else {
      setActiveEdges(new Set());
    }
  }, [activeNodeId, wf]);

  const resetExecution = () => {
    abortSimulation();
    isPausedRef.current = false;
    setStatuses({});
    setActiveEdges(new Set());
    setActiveNodeId(null);
    setCompletedSteps([]);
    setCurrentRun(null);
    setExecState('idle');
  };

  const handleWorkflowChange = (id: string) => {
    resetExecution();
    setSelectedWorkflowId(id);
    setSelectedNodeId(null);
    setAllRuns([]);
    setShowRealWorld(false);
  };

  const handleRun = async () => {
    if (execState === 'running') return;
    resetExecution();
    await new Promise(r => setTimeout(r, 50));

    const runId = `run-${++runCounterRef.current}-${Date.now()}`;
    setExecState('running');
    isPausedRef.current = false;

    await runSimulation(
      wf, runId, speed,
      {
        onStepStart: (nodeId) => {
          setActiveNodeId(nodeId);
          setStatuses(prev => ({ ...prev, [nodeId]: 'running' }));
        },
        onStepComplete: (step) => {
          setActiveNodeId(null);
          setStatuses(prev => ({ ...prev, [step.nodeId]: step.status }));
          setCompletedSteps(prev => [...prev, step]);
          if (step.status === 'failure') setExecState('done');
        },
        onRunComplete: (run) => {
          setCurrentRun(run);
          setAllRuns(prev => [...prev, run]);
          try {
            const existingRaw = localStorage.getItem(LOG_STORAGE_KEY);
            const existing = existingRaw ? JSON.parse(existingRaw) : [];
            const all = Array.isArray(existing) ? [...existing, run] : [run];
            localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(all.slice(-MAX_STORED_RUNS)));
          } catch {}
          setExecState('done');
          setActiveNodeId(null);
        },
      },
      () => isPausedRef.current
    );
  };

  const handlePause = () => { isPausedRef.current = true; setExecState('paused'); };
  const handleResume = () => { isPausedRef.current = false; setExecState('running'); };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(wf, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${wf.id}-workflow.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportLogs = () => {
    const lines: string[] = [`# Execution Log — ${wf.name}`, `Run: ${currentRun?.runId ?? 'N/A'}`, ''];
    completedSteps.forEach((s, i) => {
      lines.push(`## Step ${i + 1}: ${s.nodeLabel} (${s.status.toUpperCase()}) — ${s.durationMs}ms`);
      lines.push(...s.logLines);
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${wf.id}-logs.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedNode = wf.nodes.find(n => n.id === selectedNodeId) ?? null;
  const selectedStep = completedSteps.find(s => s.nodeId === selectedNodeId) ?? null;
  const catStyle = CATEGORY_COLORS[wf.category] ?? CATEGORY_COLORS.Core;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Top toolbar */}
      <div style={{
        padding: '8px 14px',
        background: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex', alignItems: 'center', gap: 8,
        flexShrink: 0, flexWrap: 'wrap',
      }}>
        {/* Workflow selector with category */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            value={selectedWorkflowId}
            onChange={e => handleWorkflowChange(e.target.value)}
            style={{
              border: '1.5px solid #C7D2FE', borderRadius: 8,
              padding: '5px 10px',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 600, fontSize: 13, color: '#0F172A',
              background: '#EEF2FF', outline: 'none', cursor: 'pointer',
              maxWidth: 220,
            }}
          >
            {WORKFLOWS.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <span style={{
            background: catStyle.bg, border: `1px solid ${catStyle.border}`,
            color: catStyle.color, borderRadius: 20, padding: '2px 10px',
            fontSize: 10, fontWeight: 700, letterSpacing: '0.3px', whiteSpace: 'nowrap',
          }}>{wf.category}</span>
        </div>

        {/* Real-world example toggle */}
        <button onClick={() => setShowRealWorld(v => !v)} style={{
          background: showRealWorld ? '#EEF2FF' : '#F8FAFF',
          border: `1.5px solid ${showRealWorld ? '#6366F1' : '#E2E8F0'}`,
          borderRadius: 8, padding: '5px 12px',
          color: showRealWorld ? '#4F46E5' : '#64748B',
          fontWeight: 600, fontSize: 12, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 5,
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          transition: 'all 0.15s',
        }}>
          🌍 Real-World Example
        </button>

        <div style={{ width: 1, height: 24, background: '#E2E8F0' }} />

        {/* Run controls */}
        {execState !== 'running' && (
          <button onClick={handleRun} style={{
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            border: 'none', borderRadius: 8,
            padding: '6px 16px',
            color: '#fff', fontWeight: 700, fontSize: 12,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
            boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>
            {execState === 'done' ? '↺ Re-run' : '▶ Run'}
          </button>
        )}
        {execState === 'running' && (
          <button onClick={handlePause} style={{
            background: '#FFFBEB', border: '1.5px solid #FCD34D',
            borderRadius: 8, padding: '6px 14px',
            color: '#D97706', fontWeight: 700, fontSize: 12,
            cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>⏸ Pause</button>
        )}
        {execState === 'paused' && (
          <button onClick={handleResume} style={{
            background: '#ECFDF5', border: '1.5px solid #86EFAC',
            borderRadius: 8, padding: '6px 14px',
            color: '#059669', fontWeight: 700, fontSize: 12,
            cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>▶ Resume</button>
        )}
        {execState !== 'idle' && (
          <button onClick={resetExecution} style={{
            background: '#FEF2F2', border: '1.5px solid #FCA5A5',
            borderRadius: 8, padding: '6px 12px',
            color: '#DC2626', fontWeight: 600, fontSize: 12,
            cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>⏹ Reset</button>
        )}

        <div style={{ width: 1, height: 24, background: '#E2E8F0' }} />

        {/* Speed */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 10, color: '#64748B', fontWeight: 700, letterSpacing: '0.5px' }}>SPEED</span>
          {[0.5, 1, 2, 4].map(s => (
            <button key={s} onClick={() => setSpeed(s)} style={{
              background: speed === s ? '#6366F1' : '#F1F5F9',
              border: 'none', borderRadius: 5, padding: '3px 8px',
              color: speed === s ? '#fff' : '#64748B',
              fontWeight: 600, fontSize: 11, cursor: 'pointer',
              fontFamily: 'Fira Code, monospace',
            }}>{s}x</button>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          {/* Status badge */}
          {execState !== 'idle' && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: execState === 'running' ? '#FFFBEB' : execState === 'paused' ? '#EEF2FF' : currentRun?.status === 'success' ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${execState === 'running' ? '#FCD34D' : execState === 'paused' ? '#C7D2FE' : currentRun?.status === 'success' ? '#86EFAC' : '#FCA5A5'}`,
              borderRadius: 20, padding: '3px 10px',
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: execState === 'running' ? '#F59E0B' : execState === 'paused' ? '#6366F1' : currentRun?.status === 'success' ? '#10B981' : '#EF4444',
                animation: execState === 'running' ? 'pulse 1s ease-in-out infinite' : 'none',
              }} />
              <span style={{
                fontSize: 11, fontWeight: 600,
                color: execState === 'running' ? '#D97706' : execState === 'paused' ? '#4F46E5' : currentRun?.status === 'success' ? '#059669' : '#DC2626',
              }}>
                {execState === 'running' ? `${completedSteps.length}/${wf.nodes.length} steps` :
                 execState === 'paused' ? 'Paused' :
                 currentRun?.status === 'success' ? `Done ✓ ${currentRun.totalDurationMs}ms` : 'Failed ✕'}
              </span>
            </div>
          )}

          <button onClick={() => setShowCompare(true)} style={{
            background: '#FEF3C7', border: '1px solid #FCD34D',
            borderRadius: 7, padding: '5px 10px',
            color: '#92400E', fontWeight: 600, fontSize: 11,
            cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>🔥 Compare ({allRuns.length})</button>
          <button onClick={handleExportJSON} style={{
            background: '#F0FDF4', border: '1px solid #86EFAC',
            borderRadius: 7, padding: '5px 10px',
            color: '#065F46', fontWeight: 600, fontSize: 11,
            cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
          }}>⬇ JSON</button>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

        {/* Canvas + Timeline */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

          {/* React Flow Canvas — BIGGER */}
          <div style={{ flex: 1, position: 'relative' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={NODE_TYPES}
              fitView
              fitViewOptions={{ padding: 0.15, maxZoom: 0.95 }}
              minZoom={0.3}
              maxZoom={2}
              proOptions={{ hideAttribution: true }}
              style={{ background: '#F0F6FF' }}
            >
              <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="#CBD5E1" />
              <Controls style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              }} />
              <MiniMap
                nodeColor={(n: Node) => {
                  const status = (n.data as any).status as NodeStatus;
                  return status === 'success' ? '#10B981' : status === 'failure' ? '#EF4444' : status === 'running' ? '#F59E0B' : '#CBD5E1';
                }}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                }}
                maskColor="rgba(241,245,249,0.6)"
              />
            </ReactFlow>

            {/* Node type legend */}
            <div style={{
              position: 'absolute', top: 12, right: 12,
              background: 'rgba(255,255,255,0.95)',
              border: '1px solid #E2E8F0',
              borderRadius: 10, padding: '10px 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              zIndex: 10, backdropFilter: 'blur(8px)',
            }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: '#64748B', marginBottom: 7, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                Node Types
              </div>
              {Object.entries(NODE_CONFIG).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    background: v.bg, border: `1px solid ${v.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10,
                  }}>{v.icon}</div>
                  <span style={{ fontSize: 10, color: '#374151', fontWeight: 500 }}>{v.label}</span>
                </div>
              ))}
            </div>

            {/* Real-world example overlay */}
            {showRealWorld && (
              <RealWorldPanel wf={wf} onClose={() => setShowRealWorld(false)} />
            )}
          </div>

          {/* Timeline bottom panel — draggable */}
          <div style={{
            height: bottomH,
            flexShrink: 0,
            borderTop: '3px solid #E2E8F0',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div
              style={{
                position: 'absolute', top: 0, left: 0, right: 0,
                height: 6, cursor: 'ns-resize', zIndex: 10,
              }}
              onMouseDown={(e) => {
                const startY = e.clientY;
                const startH = bottomH;
                const onMove = (ev: MouseEvent) => {
                  const delta = startY - ev.clientY;
                  setBottomH(Math.max(140, Math.min(600, startH + delta)));
                };
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
            />
            <TimelinePanel
              steps={completedSteps}
              activeNodeId={activeNodeId}
              run={currentRun}
              onExportLogs={handleExportLogs}
            />
          </div>
        </div>

        {/* Node Details Panel */}
        <NodeDetailsPanel
          node={selectedNode}
          executionStep={selectedStep}
          onClose={() => setSelectedNodeId(null)}
        />
      </div>

      {showCompare && (
        <VersionCompare runs={allRuns} onClose={() => setShowCompare(false)} />
      )}
    </div>
  );
};
import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { NODE_CONFIG, STATUS_CONFIG, NodeType, NodeStatus } from '../data/workflowDefs';

interface CustomNodeData {
  label: string;
  type: NodeType;
  status: NodeStatus;
  selected: boolean;
  onClick: () => void;
}

export const CustomNode: React.FC<NodeProps<CustomNodeData>> = memo(({ data }) => {
  const cfg = NODE_CONFIG[data.type];
  const sCfg = STATUS_CONFIG[data.status];
  const isRunning = data.status === 'running';
  const isActive = data.status !== 'idle';

  return (
    <div
      onClick={data.onClick}
      style={{
        background: isActive ? cfg.bg : '#FFFFFF',
        border: `2px solid ${data.selected ? '#6366F1' : isActive ? cfg.border : '#E2E8F0'}`,
        borderRadius: 12,
        padding: '10px 14px',
        minWidth: 150,
        cursor: 'pointer',
        boxShadow: data.selected
          ? '0 0 0 3px rgba(99,102,241,0.2), 0 4px 16px rgba(99,102,241,0.15)'
          : isActive
          ? `0 4px 16px ${cfg.border}55`
          : '0 2px 8px rgba(0,0,0,0.08)',
        transition: 'all 0.3s ease',
        position: 'relative',
        animation: isRunning ? 'ripple 1.2s ease-out infinite' : undefined,
      }}
    >
      <Handle type="target" position={Position.Left}
        style={{ background: cfg.color, border: `2px solid ${cfg.border}`, width: 10, height: 10 }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <div style={{
          width: 30, height: 30,
          background: cfg.bg,
          border: `1.5px solid ${cfg.border}`,
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, flexShrink: 0,
          boxShadow: isActive ? `0 2px 6px ${cfg.border}` : 'none',
        }}>{cfg.icon}</div>
        <div>
          <div style={{
            fontSize: 13, fontWeight: 700,
            color: isActive ? cfg.color : '#0F172A',
            fontFamily: 'Space Grotesk, sans-serif',
            letterSpacing: '-0.2px',
            lineHeight: 1.2,
          }}>{data.label}</div>
          <div style={{
            fontSize: 10, fontWeight: 600,
            color: cfg.color,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
          }}>{cfg.label}</div>
        </div>
      </div>

      {/* Status badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 5,
        background: sCfg.bg,
        borderRadius: 20,
        padding: '3px 8px',
        width: 'fit-content',
      }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: sCfg.dot,
          animation: isRunning ? 'pulse 1s ease-in-out infinite' : 'none',
        }} />
        <span style={{
          fontSize: 10, fontWeight: 600,
          color: sCfg.color,
          fontFamily: 'Space Grotesk, sans-serif',
          letterSpacing: '0.3px',
        }}>{sCfg.label}</span>
        {isRunning && <span style={{
          fontSize: 10,
          animation: 'spin 1s linear infinite',
          display: 'inline-block',
        }}>⟳</span>}
      </div>

      <Handle type="source" position={Position.Right}
        style={{ background: cfg.color, border: `2px solid ${cfg.border}`, width: 10, height: 10 }} />
    </div>
  );
});

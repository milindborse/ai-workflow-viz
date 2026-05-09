import React from 'react';
import { WORKFLOWS } from '../data/workflowDefs';

const objectives = [
  { icon: '🎨', title: 'Clean UI', desc: 'Design a user-friendly interface to visually display workflow structures and execution sequences with interactive, animated data-rich panels.' },
  { icon: '⚛️', title: 'React + TypeScript', desc: 'Implement the frontend using React 18 and TypeScript following modular component design principles with strict type safety throughout.' },
  { icon: '⚙️', title: 'Simulation Engine', desc: 'Create a simulation engine that dynamically executes each workflow step with realistic I/O data, timing delays, failure simulation, and live log streams.' },
  { icon: '📱', title: 'Responsive & Interactive', desc: 'Ensure the UI is responsive, interactive and easy to navigate for demo and evaluation purposes — with pause, replay, speed control and export features.' },
  { icon: '📚', title: 'Documentation & Demo', desc: 'Prepare proper documentation with real-world use-case examples so non-technical users can understand what each pipeline does and how it flows.' },
];

const CATEGORY_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  Core:     { bg: '#EEF2FF', color: '#4F46E5', border: '#C7D2FE' },
  Advanced: { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
  Quality:  { bg: '#ECFDF5', color: '#065F46', border: '#86EFAC' },
  Ops:      { bg: '#FFF1F2', color: '#BE123C', border: '#FDA4AF' },
};

const features = [
  { icon: '⬡', label: '8 Pipelines', desc: 'LLM Chat, RAG, Agent Loop, Multi-Agent, Tool Calling, Prompt Eng., Evaluation, LLMOps' },
  { icon: '▶', label: 'Live Simulation', desc: 'Step-by-step execution with pause, resume, speed control (0.5x – 4x) and real I/O data' },
  { icon: '🌍', label: 'Real-World Examples', desc: 'Every pipeline has a plain-English scenario non-technical users can understand' },
  { icon: '🔍', label: 'Node Inspector', desc: 'Click any node to see its full I/O data, logs, metadata and execution timing' },
  { icon: '📜', label: 'Execution Logs', desc: 'Dark-theme terminal logs stored across sessions, filterable, expandable step-by-step' },
  { icon: '📊', label: 'Dashboard & Metrics', desc: 'Mission control with KPIs, system gauge metrics, pipeline comparisons and run history' },
  { icon: '🔥', label: 'Version Compare', desc: 'Side-by-side comparison of multiple workflow runs with timing diffs' },
  { icon: '⬇', label: 'Export', desc: 'Export workflow definitions as JSON or execution logs as text files' },
];

export const About: React.FC = () => (
  <div style={{ overflowY: 'auto', height: '100%' }}>
    {/* Header */}
    <div style={{ textAlign: 'center', marginBottom: 28, animation: 'fadeUp 0.4s ease both' }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: '#EEF2FF', border: '1px solid #C7D2FE',
        borderRadius: 20, padding: '4px 16px',
        fontSize: 11, fontWeight: 600, color: '#4F46E5',
        letterSpacing: '0.5px', marginBottom: 14,
      }}>RS-FE-01 · FRONTEND MVP · VIIT PUNE</div>

      <h1 style={{
        fontSize: 32, fontWeight: 800, color: '#0F172A',
        fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.8px', marginBottom: 10,
      }}>
        AI Workflow Test Automation
      </h1>
      <p style={{ fontSize: 15, color: '#64748B', maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
        A standalone frontend application that visually represents AI workflows,
        simulates their execution with real inputs/outputs, and makes complex AI pipelines
        understandable to everyone.
      </p>
    </div>

    {/* Main Objective */}
    <div style={{
      background: 'linear-gradient(135deg, #EEF2FF, #F5F3FF)',
      border: '1px solid #C7D2FE',
      borderRadius: 14, padding: '22px 26px', marginBottom: 16,
      animation: 'fadeUp 0.4s ease 0.1s both',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#4F46E5', letterSpacing: '0.5px', marginBottom: 10, textTransform: 'uppercase' }}>
        ◈ Main Objective
      </div>
      <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.8 }}>
        Design and develop a standalone frontend application that visually represents AI workflows
        and their execution steps. Build a working MVP that demonstrates how AI processes flow from
        one step to another using an <strong>interactive, animated, and data-rich user interface</strong> —
        including simulation of real inputs, outputs, execution times, and log streams.
      </p>
    </div>

    {/* Specific Objectives */}
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      borderRadius: 14, padding: '22px 26px', marginBottom: 16,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      animation: 'fadeUp 0.4s ease 0.15s both',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: 16, textTransform: 'uppercase' }}>
        ▣ Specific Objectives
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        {objectives.map((obj, i) => (
          <div key={i} style={{
            background: '#F8FAFF', border: '1px solid #E2E8F0',
            borderRadius: 10, padding: '14px 16px',
            animation: `fadeUp 0.35s ease ${0.2 + i * 0.07}s both`,
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#C7D2FE'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(99,102,241,0.1)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
          >
            <div style={{ fontSize: 20, marginBottom: 8 }}>{obj.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', marginBottom: 4 }}>{obj.title}</div>
            <p style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.65 }}>{obj.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Pipelines overview */}
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      borderRadius: 14, padding: '22px 26px', marginBottom: 16,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      animation: 'fadeUp 0.4s ease 0.25s both',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: 16, textTransform: 'uppercase' }}>
        ⬡ Included Pipelines ({WORKFLOWS.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {WORKFLOWS.map((wf, i) => {
          const cat = CATEGORY_COLORS[wf.category] ?? CATEGORY_COLORS.Core;
          return (
            <div key={wf.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              padding: '12px 14px', background: '#F8FAFF',
              border: '1px solid #E2E8F0', borderRadius: 10,
              animation: `fadeUp 0.3s ease ${0.3 + i * 0.05}s both`,
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: cat.bg, border: `1.5px solid ${cat.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, color: cat.color, flexShrink: 0,
              }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>{wf.name}</span>
                  <span style={{
                    background: cat.bg, border: `1px solid ${cat.border}`,
                    color: cat.color, borderRadius: 20, padding: '1px 8px',
                    fontSize: 9, fontWeight: 700, letterSpacing: '0.3px',
                  }}>{wf.category}</span>
                </div>
                <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.55 }}>{wf.description}</p>
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'Fira Code, monospace', flexShrink: 0 }}>
                {wf.nodes.length} nodes
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Features grid */}
    <div style={{
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      borderRadius: 14, padding: '22px 26px', marginBottom: 16,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      animation: 'fadeUp 0.4s ease 0.35s both',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: 16, textTransform: 'uppercase' }}>
        ⚡ Key Features
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
        {features.map((f, i) => (
          <div key={i} style={{
            background: '#F8FAFF', border: '1px solid #E2E8F0',
            borderRadius: 10, padding: '12px 14px',
            animation: `fadeUp 0.3s ease ${0.4 + i * 0.04}s both`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>{f.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif' }}>{f.label}</span>
            </div>
            <p style={{ fontSize: 11, color: '#64748B', lineHeight: 1.6 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* How to use */}
    <div style={{
      background: 'linear-gradient(135deg, #0F172A, #1E293B)',
      borderRadius: 14, padding: '22px 26px',
      animation: 'fadeUp 0.4s ease 0.45s both',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#6366F1', letterSpacing: '0.5px', marginBottom: 14, textTransform: 'uppercase' }}>
        🚀 Quick Start Guide
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        {[
          { step: '1', title: 'Pick a Pipeline', desc: 'Use the dropdown in Workflow Studio to select any of the 8 pipelines', color: '#6366F1' },
          { step: '2', title: 'View Example', desc: 'Click "🌍 Real-World Example" to see a plain-English scenario for non-technical users', color: '#8B5CF6' },
          { step: '3', title: 'Run Simulation', desc: 'Hit ▶ Run to watch each node execute live with real I/O data and log streams', color: '#10B981' },
          { step: '4', title: 'Inspect Nodes', desc: 'Click any node to see its full details — input, output, logs, metadata and timing', color: '#F59E0B' },
        ].map((s, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 10, padding: '14px 16px',
            animation: `fadeUp 0.3s ease ${0.5 + i * 0.06}s both`,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: s.color + '25', border: `1.5px solid ${s.color}50`,
              color: s.color, fontWeight: 800, fontSize: 13,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 10, fontFamily: 'Space Grotesk, sans-serif',
            }}>{s.step}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#F1F5F9', marginBottom: 5, fontFamily: 'Space Grotesk, sans-serif' }}>
              {s.title}
            </div>
            <p style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.65 }}>{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
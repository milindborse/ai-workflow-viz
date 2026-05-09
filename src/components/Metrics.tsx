import React, { useEffect, useState } from 'react';

const GaugeArc: React.FC<{ value: number; max: number; color: string; label: string; unit?: string }> = ({ value, max, color, label, unit = '%' }) => {
  const [anim, setAnim] = useState(0);
  useEffect(() => { const t = setTimeout(() => setAnim(value), 400); return () => clearTimeout(t); }, [value]);
  const pct = anim / max;
  const R = 44, cx = 60, cy = 60;
  const start = -Math.PI * 0.8;
  const sweep = Math.PI * 1.6 * pct;
  const ex = cx + R * Math.cos(start + sweep), ey = cy + R * Math.sin(start + sweep);
  const tx = cx + R * Math.cos(start), ty = cy + R * Math.sin(start);
  const txe = cx + R * Math.cos(start + Math.PI * 1.6), tye = cy + R * Math.sin(start + Math.PI * 1.6);
  const large = sweep > Math.PI ? 1 : 0;
  const fillColor = pct > 0.9 ? '#EF4444' : pct > 0.7 ? '#F59E0B' : color;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width="120" height="90" viewBox="0 0 120 90">
        <path d={`M ${tx} ${ty} A ${R} ${R} 0 1 1 ${txe} ${tye}`}
          fill="none" stroke="#F1F5F9" strokeWidth="9" strokeLinecap="round" />
        {pct > 0 && (
          <path d={`M ${tx} ${ty} A ${R} ${R} 0 ${large} 1 ${ex} ${ey}`}
            fill="none" stroke={fillColor} strokeWidth="9" strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${fillColor}55)`, transition: 'all 1.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
        )}
        <text x={cx} y={cy - 2} textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif" fontSize="17" fontWeight="700" fill={fillColor}>
          {Math.round(anim)}{unit === '%' ? '%' : ''}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8" fill="#94A3B8">
          / {max}{unit}
        </text>
      </svg>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textAlign: 'center' }}>{label}</div>
    </div>
  );
};

const ProgressBar: React.FC<{ label: string; value: number; max: number; unit: string; color: string; delay: number; trend?: 'up' | 'down' | 'stable' }> = ({
  label, value, max, unit, color, delay, trend,
}) => {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(value / max * 100), delay); return () => clearTimeout(t); }, [value, max, delay]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {trend && (
            <span style={{
              fontSize: 10, fontWeight: 700,
              color: trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#94A3B8',
            }}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
            </span>
          )}
          <span style={{ fontSize: 12, fontWeight: 700, color, fontFamily: 'Fira Code, monospace' }}>{value}{unit}</span>
        </div>
      </div>
      <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${w}%`,
          background: `linear-gradient(90deg, ${color}80, ${color})`,
          borderRadius: 3,
          transition: 'width 1s cubic-bezier(0.34,1.56,0.64,1)',
        }} />
      </div>
    </div>
  );
};

const LiveMetricRow: React.FC<{ label: string; value: string; status: 'good' | 'warn' | 'bad'; icon: string }> = ({ label, value, status, icon }) => {
  const colors = { good: '#10B981', warn: '#F59E0B', bad: '#EF4444' };
  const bgs = { good: '#ECFDF5', warn: '#FFFBEB', bad: '#FEF2F2' };
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 14px', background: '#FAFAFA',
      border: '1px solid #F1F5F9', borderRadius: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: 'Fira Code, monospace', fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{value}</span>
        <div style={{
          background: bgs[status], border: `1px solid ${colors[status]}40`,
          borderRadius: 20, padding: '2px 8px',
          fontSize: 9, fontWeight: 700, color: colors[status],
          letterSpacing: '0.3px',
        }}>
          {status === 'good' ? '● HEALTHY' : status === 'warn' ? '● WARN' : '● CRITICAL'}
        </div>
      </div>
    </div>
  );
};

export const Metrics: React.FC = () => {
  const [liveTime, setLiveTime] = useState(new Date());
  const [tick, setTick] = useState(0);

  // Simulate slight value fluctuation for "live" feel
  useEffect(() => {
    const t = setInterval(() => {
      setLiveTime(new Date());
      setTick(v => v + 1);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  const cpuVal = Math.round(68 + Math.sin(tick * 0.7) * 8);
  const memVal = Math.round(62 + Math.sin(tick * 0.4 + 1) * 6);
  const rpsVal = Math.round(47 + Math.sin(tick * 0.9) * 5);

  return (
    <div style={{ overflowY: 'auto', height: '100%' }}>
      <div style={{ animation: 'fadeUp 0.4s ease both', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.5px' }}>
              System Metrics
            </h1>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>Performance analytics · AI workflow engine</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94A3B8', fontFamily: 'Fira Code, monospace' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', animation: 'pulse 2s ease-in-out infinite' }} />
            Live · {liveTime.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Gauge row */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { value: 94, max: 100, color: '#10B981', label: 'Success Rate', unit: '%' },
          { value: cpuVal, max: 100, color: '#6366F1', label: 'CPU Usage', unit: '%' },
          { value: memVal, max: 100, color: '#8B5CF6', label: 'Memory', unit: '%' },
          { value: 87, max: 100, color: '#F59E0B', label: 'Throughput', unit: '%' },
          { value: rpsVal, max: 100, color: '#0EA5E9', label: 'Req/sec', unit: '' },
        ].map((g, i) => (
          <div key={i} style={{
            flex: '1 1 120px',
            background: '#FFFFFF', border: '1px solid #E2E8F0',
            borderRadius: 12, padding: '14px 8px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            display: 'flex', justifyContent: 'center',
            animation: `fadeUp 0.4s ease ${i * 70}ms both`,
          }}>
            <GaugeArc {...g} />
          </div>
        ))}
      </div>

      {/* System health + Performance */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        {/* System Health */}
        <div style={{
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 12, padding: '16px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          animation: 'fadeUp 0.4s ease 0.2s both',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif' }}>
            🏥 System Health
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <LiveMetricRow label="API Latency (p99)" value="2.8s" status="good" icon="⚡" />
            <LiveMetricRow label="Error Rate" value="0.8%" status="good" icon="🔴" />
            <LiveMetricRow label="Queue Depth" value="3 jobs" status="good" icon="📋" />
            <LiveMetricRow label="Active Connections" value="127" status="good" icon="🔗" />
            <LiveMetricRow label="Token Rate" value="1,847/s" status="good" icon="🔤" />
            <LiveMetricRow label="Cache Hit Rate" value="82%" status="good" icon="⚡" />
          </div>
        </div>

        {/* Execution Performance */}
        <div style={{
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 12, padding: '16px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          animation: 'fadeUp 0.4s ease 0.25s both',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
            ⚙️ Execution Performance
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <ProgressBar label="Avg Step Duration" value={1.2} max={5} unit="s" color="#6366F1" delay={300} trend="stable" />
            <ProgressBar label="Pipeline Latency" value={2.8} max={10} unit="s" color="#8B5CF6" delay={400} trend="down" />
            <ProgressBar label="Concurrent Flows" value={7} max={20} unit="" color="#10B981" delay={500} trend="up" />
            <ProgressBar label="Hallucination Rate" value={6} max={100} unit="%" color="#EF4444" delay={600} trend="down" />
            <ProgressBar label="Context Utilization" value={68} max={100} unit="%" color="#F59E0B" delay={700} trend="stable" />
          </div>
        </div>
      </div>

      {/* Model Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 12, padding: '16px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          animation: 'fadeUp 0.4s ease 0.3s both',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
            🧠 Model Metrics
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <ProgressBar label="Token Throughput" value={1847} max={4096} unit="/s" color="#F59E0B" delay={300} trend="up" />
            <ProgressBar label="BLEU Score (avg)" value={73} max={100} unit="%" color="#6366F1" delay={400} trend="up" />
            <ProgressBar label="ROUGE-L (avg)" value={79} max={100} unit="%" color="#8B5CF6" delay={500} trend="stable" />
            <ProgressBar label="BERTScore (avg)" value={88} max={100} unit="%" color="#10B981" delay={600} trend="up" />
          </div>
        </div>

        <div style={{
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          borderRadius: 12, padding: '16px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          animation: 'fadeUp 0.4s ease 0.35s both',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
            💰 Cost & Infra
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <ProgressBar label="Cost per 1K Tokens" value={1.5} max={10} unit="₹" color="#6366F1" delay={300} trend="down" />
            <ProgressBar label="GPU Utilization" value={76} max={100} unit="%" color="#8B5CF6" delay={400} trend="stable" />
            <ProgressBar label="Disk I/O" value={34} max={100} unit="%" color="#0EA5E9" delay={500} trend="stable" />
            <ProgressBar label="Network Bandwidth" value={48} max={100} unit="%" color="#10B981" delay={600} trend="up" />
          </div>
        </div>
      </div>

      {/* Pipeline comparison bars */}
      <div style={{
        background: '#FFFFFF', border: '1px solid #E2E8F0',
        borderRadius: 12, padding: '16px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        animation: 'fadeUp 0.4s ease 0.4s both',
        marginBottom: 16,
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
          📊 Pipeline Success Comparison
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          {[
            { label: 'LLM Chat',    runs: 67, success: 64, color: '#6366F1' },
            { label: 'RAG',          runs: 48, success: 44, color: '#8B5CF6' },
            { label: 'Agent Loop',  runs: 32, success: 27, color: '#10B981' },
            { label: 'Multi-Agent', runs: 24, success: 22, color: '#F59E0B' },
            { label: 'Tool Call',   runs: 41, success: 39, color: '#0EA5E9' },
            { label: 'Prompt Eng.', runs: 18, success: 17, color: '#BE185D' },
            { label: 'Evaluation',  runs: 55, success: 51, color: '#92400E' },
            { label: 'LLMOps',      runs: 12, success: 11, color: '#1E3A5F' },
          ].map((p, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{ fontSize: 9, color: '#94A3B8', fontFamily: 'Fira Code, monospace' }}>{p.runs}</div>
              <div style={{ width: '100%', display: 'flex', gap: 2, height: 80, alignItems: 'flex-end' }}>
                <div style={{ flex: 1, background: '#F1F5F9', borderRadius: '3px 3px 0 0', height: `${p.runs}%`, maxHeight: '100%' }} />
                <div style={{
                  flex: 1, background: p.color,
                  borderRadius: '3px 3px 0 0', height: `${p.success / p.runs * 100}%`, maxHeight: '100%',
                  boxShadow: `0 2px 6px ${p.color}44`,
                  animation: `fadeUp 0.6s ease ${i * 60}ms both`,
                }} />
              </div>
              <div style={{ fontSize: 9, fontWeight: 600, color: '#0F172A', textAlign: 'center' }}>{p.label}</div>
              <div style={{
                fontSize: 9, fontWeight: 700, color: p.color,
                background: p.color + '15', borderRadius: 20, padding: '1px 6px',
              }}>{Math.round(p.success / p.runs * 100)}%</div>
            </div>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 40 }}>
            {[{ c: '#F1F5F9', l: 'Total' }, { c: '#6366F1', l: 'Pass' }].map(x => (
              <div key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 10, height: 10, background: x.c, borderRadius: 2 }} />
                <span style={{ fontSize: 10, color: '#64748B' }}>{x.l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infra status */}
      <div style={{
        background: '#0F172A',
        borderRadius: 12, padding: '16px',
        animation: 'fadeUp 0.4s ease 0.45s both',
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#6366F1', marginBottom: 12, fontFamily: 'Space Grotesk, sans-serif' }}>
          🛰️ Infrastructure Status
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
          {[
            { label: 'API Gateway', status: '●', color: '#10B981', detail: '48 RPS' },
            { label: 'LLM Inference', status: '●', color: '#10B981', detail: 'gpt-4o · 8 replicas' },
            { label: 'Vector DB', status: '●', color: '#10B981', detail: 'Pinecone · <20ms' },
            { label: 'Redis Cache', status: '●', color: '#10B981', detail: '82% hit rate' },
            { label: 'Log Store', status: '●', color: '#10B981', detail: 'Elasticsearch' },
            { label: 'Monitoring', status: '●', color: '#10B981', detail: 'All alerts green' },
          ].map((s, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, padding: '10px 12px',
              animation: `fadeUp 0.3s ease ${0.5 + i * 0.04}s both`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{ color: s.color, fontSize: 10 }}>{s.status}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#F1F5F9' }}>{s.label}</span>
              </div>
              <div style={{ fontSize: 10, color: '#64748B', fontFamily: 'Fira Code, monospace' }}>{s.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
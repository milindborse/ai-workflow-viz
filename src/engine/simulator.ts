import { WorkflowDef, WorkflowNodeData, ExecutionRun, ExecutionStep, NodeStatus } from '../data/workflowDefs';

function safeInputKeys(input: string): string {
  try {
    const parsed = JSON.parse(input);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const keys = Object.keys(parsed);
      return keys.length ? keys.join(', ') : '?';
    }
    return '?';
  } catch {
    return '?';
  }
}

// Build topological order for execution
function topoSort(wf: WorkflowDef): string[] {
  const inDeg: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  wf.nodes.forEach(n => { inDeg[n.id] = 0; adj[n.id] = []; });
  wf.edges.forEach(e => {
    adj[e.source].push(e.target);
    inDeg[e.target] = (inDeg[e.target] || 0) + 1;
  });
  const queue = wf.nodes.filter(n => inDeg[n.id] === 0).map(n => n.id);
  const order: string[] = [];
  while (queue.length) {
    const cur = queue.shift()!;
    order.push(cur);
    adj[cur].forEach(nxt => {
      inDeg[nxt]--;
      if (inDeg[nxt] === 0) queue.push(nxt);
    });
  }
  // fallback: add any not reached
  wf.nodes.forEach(n => { if (!order.includes(n.id)) order.push(n.id); });
  return order;
}

function makeLogLines(node: WorkflowNodeData, status: NodeStatus, durationMs: number): string[] {
  const ts = () => new Date().toISOString().substring(11, 23);
  const lines: string[] = [];
  lines.push(`[${ts()}] ▶ Starting node: ${node.label} (${node.type.toUpperCase()})`);
  lines.push(`[${ts()}] 📥 Input received — ${safeInputKeys(node.simulatedInput)}`);

  if (node.type === 'llm') {
    lines.push(`[${ts()}] 🧠 Sending prompt to model...`);
    lines.push(`[${ts()}] ⏳ Awaiting token stream...`);
  } else if (node.type === 'tool') {
    lines.push(`[${ts()}] 🔧 Invoking tool handler...`);
  } else if (node.type === 'api') {
    lines.push(`[${ts()}] 🌐 HTTP request dispatched`);
    lines.push(`[${ts()}] ⏳ Waiting for API response...`);
  } else if (node.type === 'memory') {
    lines.push(`[${ts()}] 💾 Querying memory store...`);
  } else if (node.type === 'prompt') {
    lines.push(`[${ts()}] ✍️ Building prompt template...`);
  }

  if (status === 'success') {
    lines.push(`[${ts()}] 📤 Output generated — ${durationMs}ms`);
    lines.push(`[${ts()}] ✅ Node completed successfully`);
  } else {
    lines.push(`[${ts()}] ❌ Error: Simulated failure in ${node.label}`);
    lines.push(`[${ts()}] ⚠️ Node marked FAILURE — execution halted`);
  }
  return lines;
}

export interface SimCallbacks {
  onStepStart: (nodeId: string) => void;
  onStepComplete: (step: ExecutionStep) => void;
  onRunComplete: (run: ExecutionRun) => void;
}

let abortFlag = false;
export function abortSimulation() { abortFlag = true; }

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function runSimulation(
  wf: WorkflowDef,
  runId: string,
  speedMultiplier: number,
  callbacks: SimCallbacks,
  isPaused: () => boolean
): Promise<ExecutionRun> {
  abortFlag = false;
  const order = topoSort(wf);
  const startedAt = new Date().toISOString();
  let totalDuration = 0;
  const steps: ExecutionStep[] = [];

  const run: ExecutionRun = {
    runId,
    workflowId: wf.id,
    workflowName: wf.name,
    startedAt,
    status: 'running',
    steps,
    totalDurationMs: 0,
  };

  for (const nodeId of order) {
    if (abortFlag) break;

    // wait while paused
    while (isPaused() && !abortFlag) {
      await sleep(100);
    }
    if (abortFlag) break;

    const node = wf.nodes.find(n => n.id === nodeId)!;
    callbacks.onStepStart(nodeId);

    const delay = node.simulatedDurationMs / speedMultiplier;
    await sleep(delay);

    if (abortFlag) break;

    const didFail = Math.random() < node.failureRate;
    const status: NodeStatus = didFail ? 'failure' : 'success';
    const logLines = makeLogLines(node, status, node.simulatedDurationMs);
    totalDuration += node.simulatedDurationMs;

    const step: ExecutionStep = {
      nodeId,
      nodeLabel: node.label,
      nodeType: node.type,
      status,
      input: node.simulatedInput,
      output: didFail ? '{ "error": "Simulated failure", "code": 500 }' : node.simulatedOutput,
      durationMs: node.simulatedDurationMs,
      timestamp: new Date().toISOString(),
      logLines,
    };

    steps.push(step);
    callbacks.onStepComplete(step);

    if (didFail) {
      run.status = 'failure';
      run.finishedAt = new Date().toISOString();
      run.totalDurationMs = totalDuration;
      callbacks.onRunComplete(run);
      return run;
    }
  }

  if (!abortFlag) {
    run.status = 'success';
    run.finishedAt = new Date().toISOString();
    run.totalDurationMs = totalDuration;
    callbacks.onRunComplete(run);
  }

  return run;
}

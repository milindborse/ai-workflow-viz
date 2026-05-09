// ─── Types ────────────────────────────────────────────────────────────────────

export type NodeType = 'prompt' | 'llm' | 'memory' | 'tool' | 'api' | 'output' | 'evaluator' | 'monitor';
export type NodeStatus = 'idle' | 'running' | 'success' | 'failure';

export interface WorkflowNodeData {
  id: string;
  label: string;
  type: NodeType;
  description: string;
  simulatedInput: string;
  simulatedOutput: string;
  simulatedDurationMs: number;
  failureRate: number;
  metadata: Record<string, string>;
}

export interface WorkflowEdgeDef {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface RealWorldExample {
  title: string;
  scenario: string;
  userGoal: string;
  steps: { node: string; what: string; input: string; output: string }[];
  finalResult: string;
}

export interface WorkflowDef {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: WorkflowNodeData[];
  edges: WorkflowEdgeDef[];
  realWorldExample: RealWorldExample;
}

export interface ExecutionStep {
  nodeId: string;
  nodeLabel: string;
  nodeType: NodeType;
  status: NodeStatus;
  input: string;
  output: string;
  durationMs: number;
  timestamp: string;
  logLines: string[];
}

export interface ExecutionRun {
  runId: string;
  workflowId: string;
  workflowName: string;
  startedAt: string;
  finishedAt?: string;
  totalDurationMs: number;
  status: 'running' | 'success' | 'failure' | 'paused';
  steps: ExecutionStep[];
}

// ─── Node type config ─────────────────────────────────────────────────────────

export const NODE_CONFIG: Record<NodeType, { color: string; bg: string; border: string; icon: string; label: string }> = {
  prompt:    { color: '#7C3AED', bg: '#EDE9FE', border: '#C4B5FD', icon: '✍️', label: 'Prompt' },
  llm:       { color: '#0369A1', bg: '#E0F2FE', border: '#7DD3FC', icon: '🧠', label: 'LLM' },
  memory:    { color: '#065F46', bg: '#D1FAE5', border: '#6EE7B7', icon: '💾', label: 'Memory' },
  tool:      { color: '#92400E', bg: '#FEF3C7', border: '#FCD34D', icon: '🔧', label: 'Tool' },
  api:       { color: '#1E3A5F', bg: '#DBEAFE', border: '#93C5FD', icon: '🌐', label: 'API' },
  output:    { color: '#065F46', bg: '#ECFDF5', border: '#86EFAC', icon: '📤', label: 'Output' },
  evaluator: { color: '#BE185D', bg: '#FCE7F3', border: '#F9A8D4', icon: '🎯', label: 'Evaluator' },
  monitor:   { color: '#92400E', bg: '#FFF7ED', border: '#FED7AA', icon: '📊', label: 'Monitor' },
};

export const STATUS_CONFIG: Record<NodeStatus, { color: string; bg: string; dot: string; label: string }> = {
  idle:    { color: '#6B7280', bg: '#F3F4F6', dot: '#9CA3AF', label: 'Idle' },
  running: { color: '#D97706', bg: '#FFFBEB', dot: '#F59E0B', label: 'Running' },
  success: { color: '#059669', bg: '#ECFDF5', dot: '#10B981', label: 'Success' },
  failure: { color: '#DC2626', bg: '#FEF2F2', dot: '#EF4444', label: 'Failure' },
};

// ─── Workflow definitions ─────────────────────────────────────────────────────

export const WORKFLOWS: WorkflowDef[] = [
  // ── 1. LLM Chat Pipeline ────────────────────────────────────────────────────
  {
    id: 'llm-pipeline',
    name: 'LLM Chat Pipeline',
    description: 'Full chat pipeline: prompt → memory → LLM → tool decision → response → memory update',
    category: 'Core',
    realWorldExample: {
      title: 'Customer Support Chatbot',
      scenario: 'A user asks a banking chatbot: "What\'s my account balance and any pending transactions?"',
      userGoal: 'Get an instant, personalised answer based on their account history',
      steps: [
        { node: 'User Input', what: 'User types their question', input: '"What\'s my account balance?"', output: 'Cleaned query ready for processing' },
        { node: 'Prompt Template', what: 'System adds role & rules', input: 'Raw question', output: 'Formatted prompt with bank assistant persona' },
        { node: 'Memory Lookup', what: 'Fetches last 5 messages', input: 'User ID', output: 'Chat history: "User asked about transfers last time"' },
        { node: 'Context Injection', what: 'Merges memory + prompt', input: 'History + prompt', output: 'Full enriched prompt' },
        { node: 'LLM Inference', what: 'AI generates response', input: 'Enriched prompt', output: '"Your balance is ₹24,500. No pending transactions."' },
        { node: 'Tool Call Decision', what: 'Checks if APIs needed', input: 'Response draft', output: 'Triggers account API call' },
        { node: 'Response Generation', what: 'Formats final answer', input: 'API data + draft', output: 'Structured bank response' },
        { node: 'Response Parser', what: 'Cleans & formats', input: 'Raw LLM output', output: 'Safe, formatted text' },
        { node: 'Memory Update', what: 'Saves this turn', input: 'Q&A pair', output: 'Stored for next conversation' },
        { node: 'Final Response', what: 'Delivered to user', input: 'Formatted answer', output: '✅ User sees balance on screen' },
      ],
      finalResult: 'User instantly sees their balance with full context, and the chatbot remembers this conversation for next time.',
    },
    nodes: [
      {
        id: 'lc1', label: 'User Input', type: 'prompt',
        description: 'Receives and sanitizes raw user message',
        simulatedInput: '{ "raw": "What\'s my account balance and pending transactions?", "userId": "u-4421", "sessionId": "sess-991" }',
        simulatedOutput: '{ "cleaned": "account balance pending transactions", "intent": "account_inquiry", "tokens": 8, "language": "en" }',
        simulatedDurationMs: 80,
        failureRate: 0.01,
        metadata: { 'Intent Detection': 'enabled', 'Languages': 'en, hi, mr', 'Sanitize': 'true' },
      },
      {
        id: 'lc2', label: 'Prompt Template', type: 'prompt',
        description: 'Injects user role and system instructions into structured prompt',
        simulatedInput: '{ "message": "account balance pending transactions", "systemRole": "bank-assistant-v2" }',
        simulatedOutput: '{ "prompt": "[SYSTEM] You are a helpful banking assistant for VIIT Bank. Be concise and accurate.\\n[USER] What\'s my account balance and pending transactions?", "role": "bank-assistant", "version": "v2" }',
        simulatedDurationMs: 60,
        failureRate: 0.01,
        metadata: { 'Template': 'bank-assistant-v2', 'Max tokens': '1024', 'System role': 'assistant' },
      },
      {
        id: 'lc3', label: 'Memory Lookup', type: 'memory',
        description: 'Retrieves last 5 conversation turns from session memory',
        simulatedInput: '{ "userId": "u-4421", "sessionId": "sess-991", "lookback": 5 }',
        simulatedOutput: '{ "history": [{ "role": "user", "msg": "Show last transfer" }, { "role": "assistant", "msg": "Last transfer was ₹5000 to Savings on Jan 12" }], "hits": 1, "contextTokens": 47 }',
        simulatedDurationMs: 180,
        failureRate: 0.04,
        metadata: { 'Store': 'Redis', 'TTL': '30 min', 'Lookback': '5 turns' },
      },
      {
        id: 'lc4', label: 'Context Injection', type: 'tool',
        description: 'Merges chat history with current prompt for full context',
        simulatedInput: '{ "prompt": "...", "history": [...], "maxTokens": 2000 }',
        simulatedOutput: '{ "enrichedPrompt": "[SYSTEM]...\\n[HISTORY] User asked about transfer...\\n[USER] What\'s my account balance?", "totalTokens": 156, "truncated": false }',
        simulatedDurationMs: 40,
        failureRate: 0.01,
        metadata: { 'Max context': '2000 tokens', 'Strategy': 'sliding window', 'Truncation': 'oldest first' },
      },
      {
        id: 'lc5', label: 'LLM Inference', type: 'llm',
        description: 'Sends enriched prompt to LLM and streams response tokens',
        simulatedInput: '{ "prompt": "...[enriched]...", "temperature": 0.3, "maxTokens": 512, "stream": true }',
        simulatedOutput: '{ "draft": "Your current account balance is ₹24,500. There are no pending transactions as of now. Your last transfer was ₹5,000 to your Savings account on Jan 12.", "tokensUsed": 54, "finishReason": "stop", "latencyMs": 820 }',
        simulatedDurationMs: 1200,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Temperature': '0.3', 'Stream': 'true' },
      },
      {
        id: 'lc6', label: 'Tool Call Decision', type: 'llm',
        description: 'LLM decides if external API calls are needed to complete the response',
        simulatedInput: '{ "draft": "...", "availableTools": ["get_balance", "get_transactions", "transfer_funds"] }',
        simulatedOutput: '{ "toolRequired": true, "tool": "get_balance", "args": { "userId": "u-4421" }, "reason": "Need live balance data" }',
        simulatedDurationMs: 350,
        failureRate: 0.03,
        metadata: { 'Tools available': '3', 'Strategy': 'function-calling', 'Model': 'gpt-4o' },
      },
      {
        id: 'lc7', label: 'Response Generation', type: 'api',
        description: 'Calls banking API, merges live data into final response',
        simulatedInput: '{ "tool": "get_balance", "userId": "u-4421" }',
        simulatedOutput: '{ "balance": 24500, "currency": "INR", "lastUpdated": "2025-01-15T10:30:00Z", "pendingCount": 0 }',
        simulatedDurationMs: 280,
        failureRate: 0.05,
        metadata: { 'API': 'Core Banking System', 'Auth': 'OAuth2', 'Timeout': '5s' },
      },
      {
        id: 'lc8', label: 'Response Parser', type: 'tool',
        description: 'Formats, sanitizes and safety-checks the final response text',
        simulatedInput: '{ "raw": "Your current account balance is ₹24,500...", "liveData": { "balance": 24500 } }',
        simulatedOutput: '{ "text": "Your account balance is **₹24,500** 💰\\nNo pending transactions. Last transfer: ₹5,000 to Savings (Jan 12)", "safe": true, "format": "markdown", "wordCount": 28 }',
        simulatedDurationMs: 70,
        failureRate: 0.01,
        metadata: { 'Safety check': 'enabled', 'Format': 'markdown', 'PII filter': 'active' },
      },
      {
        id: 'lc9', label: 'Memory Update', type: 'memory',
        description: 'Persists this conversation turn to session memory for future context',
        simulatedInput: '{ "sessionId": "sess-991", "turn": { "user": "balance inquiry", "assistant": "₹24,500 balance..." } }',
        simulatedOutput: '{ "stored": true, "memoryKey": "sess-991-turn-8", "expiresIn": "30m", "totalTurns": 8 }',
        simulatedDurationMs: 90,
        failureRate: 0.02,
        metadata: { 'Store': 'Redis', 'TTL': '30 min', 'Max turns': '20' },
      },
      {
        id: 'lc10', label: 'Final Response', type: 'output',
        description: 'Delivers formatted response to user interface via WebSocket',
        simulatedInput: '{ "text": "Your account balance is **₹24,500**...", "safe": true, "sessionId": "sess-991" }',
        simulatedOutput: '{ "status": "delivered", "responseId": "resp-7743", "channel": "websocket", "latencyMs": 2310, "userSatisfaction": "pending" }',
        simulatedDurationMs: 45,
        failureRate: 0,
        metadata: { 'Channel': 'WebSocket', 'Format': 'SSE', 'Compress': 'gzip' },
      },
    ],
    edges: [
      { id: 'lce1', source: 'lc1', target: 'lc2', label: 'cleaned input' },
      { id: 'lce2', source: 'lc2', target: 'lc3', label: 'userId' },
      { id: 'lce3', source: 'lc2', target: 'lc4', label: 'prompt' },
      { id: 'lce4', source: 'lc3', target: 'lc4', label: 'history' },
      { id: 'lce5', source: 'lc4', target: 'lc5', label: 'enriched prompt' },
      { id: 'lce6', source: 'lc5', target: 'lc6', label: 'draft response' },
      { id: 'lce7', source: 'lc6', target: 'lc7', label: 'tool call' },
      { id: 'lce8', source: 'lc7', target: 'lc8', label: 'live data + draft' },
      { id: 'lce9', source: 'lc8', target: 'lc9', label: 'final text' },
      { id: 'lce10', source: 'lc9', target: 'lc10', label: 'stored + text' },
    ],
  },

  // ── 2. RAG Retrieval Pipeline ───────────────────────────────────────────────
  {
    id: 'rag-pipeline',
    name: 'RAG Retrieval Pipeline',
    description: 'Full RAG: query preprocessing → embedding → vector search → context injection → LLM → answer',
    category: 'Core',
    realWorldExample: {
      title: 'Medical Information Assistant',
      scenario: 'A doctor asks: "What are the contraindications for prescribing ibuprofen to elderly patients?"',
      userGoal: 'Get a grounded, citation-backed answer from medical literature — not just generic AI knowledge',
      steps: [
        { node: 'User Query', what: 'Doctor types question', input: 'Free-text medical query', output: 'Cleaned, structured query' },
        { node: 'Query Preprocessing', what: 'Optimizes query for search', input: 'Raw question', output: 'Keywords: "ibuprofen contraindications elderly NSAID"' },
        { node: 'Embedding Model', what: 'Converts text to numbers', input: 'Query text', output: '1536-dimensional vector [0.021, -0.134, ...]' },
        { node: 'Retriever', what: 'Finds similar documents', input: 'Query vector', output: 'Top-5 matching document IDs' },
        { node: 'Vector Database', what: 'Searches 50K medical papers', input: 'Vector + filters', output: 'Ranked doc chunks with scores' },
        { node: 'Top-K Documents', what: 'Selects best 5 passages', input: 'Scored results', output: '5 relevant medical text chunks' },
        { node: 'Context Injection', what: 'Builds LLM prompt', input: 'Docs + question', output: 'Prompt with cited sources' },
        { node: 'LLM Generation', what: 'Generates grounded answer', input: 'Context + query', output: 'Answer with citation IDs' },
        { node: 'Response Parser', what: 'Formats citations', input: 'Raw answer', output: 'Structured answer with refs' },
        { node: 'Final Answer', what: 'Returns to doctor', input: 'Formatted response', output: '✅ Medical answer with 3 citations' },
      ],
      finalResult: 'Doctor receives an accurate, source-cited answer based on real medical literature — not hallucinated facts.',
    },
    nodes: [
      {
        id: 'rg1', label: 'User Query', type: 'prompt',
        description: 'Accepts raw user question and prepares it for retrieval',
        simulatedInput: '{ "question": "What are contraindications for ibuprofen in elderly patients?", "domain": "medical", "userId": "dr-221" }',
        simulatedOutput: '{ "query": "ibuprofen contraindications elderly patients", "domain": "medical", "language": "en", "complexity": "high" }',
        simulatedDurationMs: 80,
        failureRate: 0.01,
        metadata: { 'Domain': 'medical', 'Language': 'en', 'Query type': 'factual' },
      },
      {
        id: 'rg2', label: 'Query Preprocessing', type: 'tool',
        description: 'Cleans, expands and optimizes query for maximum retrieval accuracy',
        simulatedInput: '{ "query": "ibuprofen contraindications elderly patients", "expandSynonyms": true }',
        simulatedOutput: '{ "optimized": "ibuprofen NSAID contraindications elderly geriatric patients renal kidney GI gastrointestinal risk", "synonymsAdded": 4, "stopWordsRemoved": 3, "ready": true }',
        simulatedDurationMs: 120,
        failureRate: 0.02,
        metadata: { 'Synonyms': 'MedNLP dict', 'Stop words': 'removed', 'Stemming': 'enabled' },
      },
      {
        id: 'rg3', label: 'Embedding Model', type: 'api',
        description: 'Converts optimized query text into a dense 1536-dimensional vector',
        simulatedInput: '{ "text": "ibuprofen NSAID contraindications elderly geriatric...", "model": "text-embedding-3-small" }',
        simulatedOutput: '{ "vector": [0.021, -0.134, 0.887, 0.445, -0.223, ...], "dimensions": 1536, "model": "text-embedding-3-small", "tokenCount": 18 }',
        simulatedDurationMs: 340,
        failureRate: 0.03,
        metadata: { 'Model': 'text-embedding-3-small', 'Dimensions': '1536', 'Provider': 'OpenAI' },
      },
      {
        id: 'rg4', label: 'Retriever', type: 'tool',
        description: 'Performs approximate nearest-neighbour search to find similar document chunks',
        simulatedInput: '{ "vector": [...1536 dims...], "topK": 10, "filters": { "domain": "medical", "year": ">2018" } }',
        simulatedOutput: '{ "candidates": 10, "filtered": 8, "topScores": [0.94, 0.91, 0.88, 0.85, 0.82], "searchMs": 14 }',
        simulatedDurationMs: 180,
        failureRate: 0.03,
        metadata: { 'Algorithm': 'HNSW', 'TopK': '10', 'Filters': 'domain + year' },
      },
      {
        id: 'rg5', label: 'Vector Database', type: 'api',
        description: 'FAISS/Pinecone vector DB storing 50K medical paper embeddings',
        simulatedInput: '{ "queryVector": [...], "namespace": "medical-papers-v3", "topK": 5, "includeMetadata": true }',
        simulatedOutput: '{ "results": [{ "id": "doc-441", "score": 0.94, "text": "NSAIDs including ibuprofen are contraindicated in patients with CKD stages 3-5...", "source": "NEJM 2021" }, { "id": "doc-229", "score": 0.91, "text": "Elderly patients (>65) face 3x higher risk of GI bleeding with NSAID use...", "source": "Lancet 2020" }], "totalDocs": 50000 }',
        simulatedDurationMs: 260,
        failureRate: 0.05,
        metadata: { 'DB': 'Pinecone', 'Namespace': 'medical-v3', 'Documents': '50,000' },
      },
      {
        id: 'rg6', label: 'Top-K Documents', type: 'tool',
        description: 'Re-ranks and selects the top 5 most relevant document chunks',
        simulatedInput: '{ "candidates": [...8 docs...], "query": "ibuprofen contraindications elderly", "rerank": true }',
        simulatedOutput: '{ "selected": 5, "docs": [{ "rank": 1, "text": "NSAIDs contraindicated in CKD stages 3-5...", "citation": "NEJM 2021" }, { "rank": 2, "text": "3x GI bleeding risk elderly...", "citation": "Lancet 2020" }], "totalTokens": 487 }',
        simulatedDurationMs: 140,
        failureRate: 0.02,
        metadata: { 'Reranker': 'cross-encoder', 'Final K': '5', 'Max tokens': '2000' },
      },
      {
        id: 'rg7', label: 'Context Injection', type: 'tool',
        description: 'Builds final LLM prompt by combining retrieved docs with user question',
        simulatedInput: '{ "docs": [...5 ranked docs...], "question": "contraindications ibuprofen elderly?", "maxContextTokens": 2000 }',
        simulatedOutput: '{ "prompt": "[SYSTEM] Answer using only the provided medical literature. Cite sources.\\n[CONTEXT]\\n1. [NEJM 2021] NSAIDs contraindicated in CKD...\\n2. [Lancet 2020] 3x GI bleeding risk...\\n[QUESTION] What are contraindications?", "tokenCount": 612 }',
        simulatedDurationMs: 90,
        failureRate: 0.01,
        metadata: { 'Template': 'RAG-medical-v2', 'Citation': 'inline', 'Max tokens': '2000' },
      },
      {
        id: 'rg8', label: 'LLM Generation', type: 'llm',
        description: 'Generates grounded answer using retrieved context',
        simulatedInput: '{ "prompt": "...[context + question]...", "temperature": 0.2, "maxTokens": 600 }',
        simulatedOutput: '{ "answer": "Key contraindications for ibuprofen in elderly patients include:\\n1. Chronic Kidney Disease (CKD stages 3-5) — NSAIDs reduce renal blood flow [NEJM 2021]\\n2. High GI bleeding risk — elderly face 3x increased risk [Lancet 2020]\\n3. Heart failure — fluid retention worsens condition\\nAlternatives: acetaminophen for pain management.", "citations": ["NEJM 2021", "Lancet 2020"], "grounded": true, "tokensUsed": 112 }',
        simulatedDurationMs: 1400,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Temperature': '0.2', 'Grounded': 'true' },
      },
      {
        id: 'rg9', label: 'Response Parser', type: 'tool',
        description: 'Structures answer, validates citations, checks medical safety flags',
        simulatedInput: '{ "raw": "Key contraindications...", "citations": ["NEJM 2021", "Lancet 2020"], "safetyCheck": true }',
        simulatedOutput: '{ "structured": { "answer": "...", "citations": [{ "id": "NEJM 2021", "url": "nejm.org/doi/..." }, { "id": "Lancet 2020", "url": "lancet.com/..." }], "safetyFlags": [], "confidence": 0.94 } }',
        simulatedDurationMs: 80,
        failureRate: 0.01,
        metadata: { 'Citation validation': 'enabled', 'Medical safety': 'active', 'Confidence': 'scored' },
      },
      {
        id: 'rg10', label: 'Final Answer', type: 'output',
        description: 'Returns grounded medical answer with clickable citations to the doctor',
        simulatedInput: '{ "answer": "...", "citations": [...], "confidence": 0.94 }',
        simulatedOutput: '{ "status": "delivered", "responseId": "rag-8821", "withCitations": true, "confidence": 0.94, "latencyMs": 2593 }',
        simulatedDurationMs: 50,
        failureRate: 0,
        metadata: { 'Format': 'markdown', 'Citations': 'inline', 'Confidence': '0.94' },
      },
    ],
    edges: [
      { id: 'rge1', source: 'rg1', target: 'rg2', label: 'raw query' },
      { id: 'rge2', source: 'rg2', target: 'rg3', label: 'optimized query' },
      { id: 'rge3', source: 'rg3', target: 'rg4', label: 'query vector' },
      { id: 'rge4', source: 'rg4', target: 'rg5', label: 'ANN search' },
      { id: 'rge5', source: 'rg5', target: 'rg6', label: 'candidates' },
      { id: 'rge6', source: 'rg6', target: 'rg7', label: 'top-K docs' },
      { id: 'rge7', source: 'rg1', target: 'rg7', label: 'original question' },
      { id: 'rge8', source: 'rg7', target: 'rg8', label: 'enriched prompt' },
      { id: 'rge9', source: 'rg8', target: 'rg9', label: 'raw answer' },
      { id: 'rge10', source: 'rg9', target: 'rg10', label: 'structured answer' },
    ],
  },

  // ── 3. AI Agent Loop ────────────────────────────────────────────────────────
  {
    id: 'agent-loop',
    name: 'AI Agent Loop',
    description: 'Autonomous ReAct agent: goal → plan → think → act → observe → reflect → repeat',
    category: 'Core',
    realWorldExample: {
      title: 'AI Research Assistant',
      scenario: 'You ask an AI: "Book me the cheapest flight from Pune to Delhi next Friday, under ₹5000"',
      userGoal: 'Have an AI autonomously search, compare, and book a flight without manual steps',
      steps: [
        { node: 'User Goal', what: 'User gives high-level task', input: '"Book cheapest Pune→Delhi flight Friday <₹5000"', output: 'Parsed goal with constraints' },
        { node: 'Agent Brain', what: 'AI plans approach', input: 'Goal + available tools', output: 'Decision: use flight search tool' },
        { node: 'Thought', what: 'AI reasons out loud', input: 'Current state', output: '"I need to search flights first, then compare prices"' },
        { node: 'Action', what: 'Picks a tool to use', input: 'Thought output', output: 'Call: search_flights(PNQ→DEL, Friday)' },
        { node: 'Tool Execution', what: 'Actually calls flight API', input: 'Tool + parameters', output: 'List of 12 available flights with prices' },
        { node: 'Observation', what: 'AI reads results', input: 'API response', output: '"Found IndiGo 6E-234 at ₹4,200 — cheapest option"' },
        { node: 'Reflection', what: 'Decides if goal is met', input: 'Observation', output: '"Price < ₹5000 ✓. Proceed to booking step"' },
        { node: 'Final Answer', what: 'Reports to user', input: 'All loop results', output: '✅ "Booked IndiGo 6E-234, ₹4,200, departs 7:45 AM"' },
      ],
      finalResult: 'The AI independently searched, compared, and booked the flight — user just gave the goal, AI handled everything.',
    },
    nodes: [
      {
        id: 'ag1', label: 'User Goal', type: 'prompt',
        description: 'Receives high-level user goal and initialises agent context',
        simulatedInput: '{ "goal": "Find top 3 AI papers from 2024 and create a summary report", "agentId": "agent-07", "constraints": { "maxSteps": 10, "timeout": "120s" } }',
        simulatedOutput: '{ "structuredGoal": "research:papers:AI:2024:top3:summarize", "tools": ["web_search", "arxiv_search", "summarizer", "memory_write", "report_gen"], "agentContext": { "step": 0, "done": false } }',
        simulatedDurationMs: 120,
        failureRate: 0.01,
        metadata: { 'Agent': 'ReAct-v2', 'Max steps': '10', 'Strategy': 'ReAct' },
      },
      {
        id: 'ag2', label: 'Agent Brain (LLM)', type: 'llm',
        description: 'Core LLM that reasons, plans and decides next actions in ReAct loop',
        simulatedInput: '{ "goal": "Find top 3 AI papers 2024...", "history": [], "tools": ["web_search", "arxiv_search", "summarizer"], "step": 1 }',
        simulatedOutput: '{ "thought": "I need to search arXiv for highly-cited AI papers published in 2024. I\'ll start with arxiv_search.", "action": "arxiv_search", "actionInput": { "query": "AI machine learning 2024 top papers", "sortBy": "citations" }, "done": false }',
        simulatedDurationMs: 980,
        failureRate: 0.05,
        metadata: { 'Model': 'gpt-4o', 'Strategy': 'ReAct', 'Temperature': '0.4' },
      },
      {
        id: 'ag3', label: 'Thought', type: 'tool',
        description: 'Explicit reasoning step — AI writes out its chain of thought before acting',
        simulatedInput: '{ "context": "Goal: find AI papers. Step: 1. History: none", "llmOutput": "I need to search arXiv..." }',
        simulatedOutput: '{ "thought": "Step 1: Search arXiv for top AI papers 2024 sorted by citations. Step 2: Summarize each. Step 3: Write report. Starting with arxiv_search.", "confidence": 0.89, "nextAction": "arxiv_search" }',
        simulatedDurationMs: 200,
        failureRate: 0.02,
        metadata: { 'Chain-of-thought': 'enabled', 'Logging': 'verbose', 'Confidence': 'scored' },
      },
      {
        id: 'ag4', label: 'Action', type: 'tool',
        description: 'Selects and prepares the appropriate tool call based on reasoning',
        simulatedInput: '{ "thought": "Search arXiv for top AI papers", "availableTools": ["arxiv_search", "web_search", "summarizer"] }',
        simulatedOutput: '{ "selectedTool": "arxiv_search", "params": { "query": "machine learning LLM 2024", "maxResults": 10, "sortBy": "citationCount" }, "fallback": "web_search" }',
        simulatedDurationMs: 90,
        failureRate: 0.02,
        metadata: { 'Tool selection': 'LLM-driven', 'Fallback': 'web_search', 'Retry': '3x' },
      },
      {
        id: 'ag5', label: 'Tool Execution', type: 'api',
        description: 'Executes the selected tool (arxiv search, web API, function call)',
        simulatedInput: '{ "tool": "arxiv_search", "params": { "query": "machine learning LLM 2024", "maxResults": 10 } }',
        simulatedOutput: '{ "results": [{ "title": "Mamba-2: Linear-Time SSM", "arxiv": "2405.21060", "citations": 1843, "year": 2024 }, { "title": "Gemini 1.5 Flash", "arxiv": "2403.05530", "citations": 1241 }, { "title": "LLaMA-3 Technical Report", "arxiv": "2407.21783", "citations": 987 }], "totalFound": 847 }',
        simulatedDurationMs: 1100,
        failureRate: 0.07,
        metadata: { 'API': 'arXiv + Semantic Scholar', 'Rate limit': '100/min', 'Cache': '1hr' },
      },
      {
        id: 'ag6', label: 'Observation', type: 'tool',
        description: 'Parses and structures the tool result for the agent\'s next reasoning step',
        simulatedInput: '{ "toolResult": { "results": [...3 papers...] }, "tool": "arxiv_search" }',
        simulatedOutput: '{ "observation": "Found 3 highly-cited 2024 AI papers: Mamba-2 (1843 citations), Gemini 1.5 Flash (1241 citations), LLaMA-3 (987 citations). Need to summarize each.", "nextStep": "summarize_papers", "goalProgress": 0.4 }',
        simulatedDurationMs: 150,
        failureRate: 0.02,
        metadata: { 'Parser': 'structured', 'Progress': 'tracked', 'Goal check': 'enabled' },
      },
      {
        id: 'ag7', label: 'Reflection', type: 'llm',
        description: 'Agent reflects on progress, decides whether to loop or complete',
        simulatedInput: '{ "goal": "Find top 3 AI papers and summarize", "observation": "Found 3 papers...", "step": 2, "history": [...] }',
        simulatedOutput: '{ "reflection": "I have found the 3 papers. Goal is 40% complete. Next I must summarize each paper. I will call the summarizer tool for each.", "continueLoop": true, "nextAction": "summarize", "estimatedStepsLeft": 2 }',
        simulatedDurationMs: 720,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Self-eval': 'enabled', 'Loop decision': 'LLM-driven' },
      },
      {
        id: 'ag8', label: 'Final Answer', type: 'output',
        description: 'Compiles all loop results into the final deliverable report',
        simulatedInput: '{ "goal": "Top 3 AI papers 2024 summary", "allObservations": [...], "summaries": [...], "loopCompleted": true }',
        simulatedOutput: '{ "report": "# Top 3 AI Papers of 2024\\n\\n## 1. Mamba-2\\nLinear-time sequence model replacing attention...\\n\\n## 2. Gemini 1.5 Flash\\nMultimodal model with 1M token context...\\n\\n## 3. LLaMA-3\\nMeta\'s open-source frontier model...", "wordCount": 387, "stepsUsed": 4, "status": "complete" }',
        simulatedDurationMs: 140,
        failureRate: 0,
        metadata: { 'Format': 'Markdown', 'Steps used': '4', 'Report sections': '3' },
      },
    ],
    edges: [
      { id: 'age1', source: 'ag1', target: 'ag2', label: 'goal + tools' },
      { id: 'age2', source: 'ag2', target: 'ag3', label: 'raw thought' },
      { id: 'age3', source: 'ag3', target: 'ag4', label: 'reasoned thought' },
      { id: 'age4', source: 'ag4', target: 'ag5', label: 'tool + params' },
      { id: 'age5', source: 'ag5', target: 'ag6', label: 'tool result' },
      { id: 'age6', source: 'ag6', target: 'ag7', label: 'observation' },
      { id: 'age7', source: 'ag7', target: 'ag2', label: 'loop back (if incomplete)' },
      { id: 'age8', source: 'ag7', target: 'ag8', label: 'done → compile' },
    ],
  },

  // ── 4. Multi-Agent Pipeline ─────────────────────────────────────────────────
  {
    id: 'multi-agent',
    name: 'Multi-Agent Pipeline',
    description: 'Orchestrator dispatches tasks to specialised sub-agents, aggregates results',
    category: 'Advanced',
    realWorldExample: {
      title: 'AI-Powered News Briefing',
      scenario: 'A news app runs every morning: "Give me a comprehensive tech briefing — latest AI news, top company stocks, and 3 key events"',
      userGoal: 'Receive a complete briefing automatically compiled by specialised AI agents',
      steps: [
        { node: 'Task Input', what: 'Task arrives at orchestrator', input: '"Morning tech briefing"', output: 'Task split into 3 subtasks' },
        { node: 'Orchestrator LLM', what: 'Plans multi-agent strategy', input: 'Task + agent catalog', output: 'Assigns: News Agent, Finance Agent, Events Agent' },
        { node: 'News Agent', what: 'Searches tech news APIs', input: 'Query: AI news last 24h', output: '5 top AI news articles' },
        { node: 'Finance Agent', what: 'Fetches stock data', input: 'Tickers: MSFT, GOOGL, NVDA', output: 'Price changes + sentiment' },
        { node: 'Events Agent', what: 'Searches calendar/events', input: 'Filter: tech events this week', output: '3 major upcoming events' },
        { node: 'Result Aggregator', what: 'Combines all agent outputs', input: '3 separate results', output: 'Unified briefing draft' },
        { node: 'Conflict Resolver', what: 'Resolves contradictions', input: 'Draft with possible duplicates', output: 'Deduplicated, verified content' },
        { node: 'Final Report', what: 'Formatted briefing to user', input: 'Clean content', output: '✅ Morning briefing ready' },
      ],
      finalResult: 'A complete, accurate morning briefing compiled by 3 specialised agents working in parallel — delivered in seconds.',
    },
    nodes: [
      {
        id: 'ma1', label: 'Task Input', type: 'prompt',
        description: 'Receives complex task and initiates multi-agent orchestration',
        simulatedInput: '{ "task": "Comprehensive morning tech briefing: AI news, FAANG stocks, key events", "priority": "high", "deadline": "08:00" }',
        simulatedOutput: '{ "parsedTask": "morning_briefing", "subtasks": ["ai_news_24h", "faang_stocks", "tech_events_week"], "agentCount": 3, "parallel": true }',
        simulatedDurationMs: 100,
        failureRate: 0.01,
        metadata: { 'Orchestrator': 'v2', 'Max agents': '5', 'Parallel': 'true' },
      },
      {
        id: 'ma2', label: 'Orchestrator LLM', type: 'llm',
        description: 'Plans task decomposition and assigns subtasks to specialised agents',
        simulatedInput: '{ "task": "morning_briefing", "availableAgents": ["news_agent", "finance_agent", "events_agent", "summarizer_agent"], "subtasks": [...] }',
        simulatedOutput: '{ "assignments": { "news_agent": "AI news last 24h top 5", "finance_agent": "MSFT GOOGL NVDA AMZN AAPL price + sentiment", "events_agent": "tech events this week" }, "executionPlan": "parallel", "aggregationStrategy": "merge_then_rank" }',
        simulatedDurationMs: 850,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Agents available': '4', 'Strategy': 'parallel dispatch' },
      },
      {
        id: 'ma3', label: 'News Agent', type: 'api',
        description: 'Specialised agent that searches and curates AI/tech news',
        simulatedInput: '{ "agent": "news_agent", "task": "AI news last 24h", "sources": ["TechCrunch", "Wired", "ArsTechnica"], "maxItems": 5 }',
        simulatedOutput: '{ "articles": [{ "title": "OpenAI releases GPT-5", "source": "TechCrunch", "sentiment": "positive", "importance": 9.2 }, { "title": "Google DeepMind AlphaFold 3 update", "source": "Nature", "importance": 8.7 }], "fetchTime": "890ms" }',
        simulatedDurationMs: 1200,
        failureRate: 0.06,
        metadata: { 'Sources': 'TechCrunch, Wired, Nature', 'Items': '5', 'Sentiment': 'analyzed' },
      },
      {
        id: 'ma4', label: 'Finance Agent', type: 'api',
        description: 'Specialised agent that retrieves live stock prices and market sentiment',
        simulatedInput: '{ "agent": "finance_agent", "tickers": ["MSFT", "GOOGL", "NVDA", "AMZN", "AAPL"], "include": ["price", "change_pct", "sentiment"] }',
        simulatedOutput: '{ "stocks": [{ "ticker": "NVDA", "price": 875.20, "change": "+3.2%", "sentiment": "bullish" }, { "ticker": "MSFT", "price": 412.50, "change": "+1.1%", "sentiment": "neutral" }], "marketMood": "risk-on" }',
        simulatedDurationMs: 980,
        failureRate: 0.05,
        metadata: { 'Provider': 'Alpha Vantage', 'Tickers': 'FAANG+NVDA', 'Sentiment': 'NLP-based' },
      },
      {
        id: 'ma5', label: 'Events Agent', type: 'api',
        description: 'Specialised agent that finds upcoming tech conferences and product launches',
        simulatedInput: '{ "agent": "events_agent", "filter": "tech", "timeRange": "this_week", "maxEvents": 5 }',
        simulatedOutput: '{ "events": [{ "name": "Google I/O 2025", "date": "2025-01-16", "type": "conference", "importance": "high" }, { "name": "Apple Spring Event", "date": "2025-01-18", "type": "product_launch" }], "eventsFound": 3 }',
        simulatedDurationMs: 760,
        failureRate: 0.04,
        metadata: { 'Sources': 'Eventbrite, Meetup, Official', 'Filter': 'tech', 'Range': 'this week' },
      },
      {
        id: 'ma6', label: 'Result Aggregator', type: 'tool',
        description: 'Merges all agent outputs into a unified, deduplicated briefing',
        simulatedInput: '{ "newsResults": {...}, "financeResults": {...}, "eventsResults": {...}, "strategy": "merge_then_rank" }',
        simulatedOutput: '{ "merged": { "news": [...5 articles...], "stocks": [...5 stocks...], "events": [...3 events...] }, "duplicatesRemoved": 2, "totalItems": 11 }',
        simulatedDurationMs: 220,
        failureRate: 0.02,
        metadata: { 'Dedup': 'enabled', 'Ranking': 'importance score', 'Format': 'unified JSON' },
      },
      {
        id: 'ma7', label: 'Conflict Resolver', type: 'llm',
        description: 'LLM verifies facts, resolves contradictions between agents',
        simulatedInput: '{ "merged": {...11 items...}, "checkContradictions": true, "verifyFacts": true }',
        simulatedOutput: '{ "verified": true, "contradictions": 0, "factsChecked": 11, "removed": 1, "finalItems": 10, "confidence": 0.91 }',
        simulatedDurationMs: 640,
        failureRate: 0.03,
        metadata: { 'Model': 'gpt-4o', 'Fact-check': 'enabled', 'Confidence threshold': '0.8' },
      },
      {
        id: 'ma8', label: 'Final Report', type: 'output',
        description: 'Formats the complete multi-agent briefing for delivery',
        simulatedInput: '{ "verified": {...10 items...}, "format": "morning_briefing", "style": "concise" }',
        simulatedOutput: '{ "briefing": "# 🌅 Tech Briefing — Jan 15, 2025\\n\\n## 📰 Top AI News\\n1. OpenAI GPT-5 launch...\\n\\n## 📈 Markets\\nNVDA +3.2% (bullish)...\\n\\n## 🗓️ Events\\nGoogle I/O starts Jan 16...", "wordCount": 412, "readTime": "2 min", "status": "delivered" }',
        simulatedDurationMs: 120,
        failureRate: 0,
        metadata: { 'Format': 'Markdown', 'Read time': '2 min', 'Delivery': 'push + email' },
      },
    ],
    edges: [
      { id: 'mae1', source: 'ma1', target: 'ma2', label: 'complex task' },
      { id: 'mae2', source: 'ma2', target: 'ma3', label: 'news subtask' },
      { id: 'mae3', source: 'ma2', target: 'ma4', label: 'finance subtask' },
      { id: 'mae4', source: 'ma2', target: 'ma5', label: 'events subtask' },
      { id: 'mae5', source: 'ma3', target: 'ma6', label: 'news results' },
      { id: 'mae6', source: 'ma4', target: 'ma6', label: 'stock results' },
      { id: 'mae7', source: 'ma5', target: 'ma6', label: 'event results' },
      { id: 'mae8', source: 'ma6', target: 'ma7', label: 'merged data' },
      { id: 'mae9', source: 'ma7', target: 'ma8', label: 'verified data' },
    ],
  },

  // ── 5. Tool Calling Pipeline ────────────────────────────────────────────────
  {
    id: 'tool-calling',
    name: 'Tool Calling Pipeline',
    description: 'LLM detects intent → selects tools → calls APIs → injects results → final response',
    category: 'Advanced',
    realWorldExample: {
      title: 'Smart Personal Assistant',
      scenario: 'User says: "Set a meeting with Priya tomorrow at 3pm and email her the agenda"',
      userGoal: 'Have AI automatically create calendar events AND send emails without switching apps',
      steps: [
        { node: 'User Request', what: 'User makes a request', input: '"Set meeting with Priya tomorrow 3pm + email agenda"', output: 'Request ready for LLM' },
        { node: 'LLM Analyser', what: 'Understands the request', input: 'User text', output: 'Identifies 2 tools needed: calendar + email' },
        { node: 'Tool Detector', what: 'Extracts tool calls', input: 'LLM analysis', output: '["create_event", "send_email"]' },
        { node: 'API Dispatcher', what: 'Calls Google Calendar API', input: 'Event details', output: 'Meeting created: Cal ID 8821' },
        { node: 'Result Collector', what: 'Gathers all API responses', input: 'Calendar + email results', output: 'Both tasks successful' },
        { node: 'LLM Response', what: 'Summarises what happened', input: 'API results', output: '"Done! Meeting set and email sent to Priya"' },
        { node: 'Final Response', what: 'User sees confirmation', input: 'Summary', output: '✅ User notified with links' },
      ],
      finalResult: 'AI completed both tasks in one response — meeting created, email sent, user gets a clean confirmation.',
    },
    nodes: [
      {
        id: 'tc1', label: 'User Request', type: 'prompt',
        description: 'Receives user message and prepares it for intent + tool detection',
        simulatedInput: '{ "message": "Set a meeting with Priya tomorrow at 3pm and send her the Q3 review agenda", "userId": "u-881" }',
        simulatedOutput: '{ "message": "Set a meeting with Priya tomorrow at 3pm and send her the Q3 review agenda", "intent": "multi_action", "actions": ["calendar", "email"], "complexity": "medium" }',
        simulatedDurationMs: 60,
        failureRate: 0.01,
        metadata: { 'Intent model': 'fine-tuned', 'Actions detected': '2' },
      },
      {
        id: 'tc2', label: 'LLM Analyser', type: 'llm',
        description: 'LLM with function-calling capability parses message and identifies tool calls needed',
        simulatedInput: '{ "message": "...", "tools": [{ "name": "create_calendar_event", "desc": "Creates a calendar event" }, { "name": "send_email", "desc": "Sends an email" }, { "name": "search_contacts", "desc": "Looks up contact details" }] }',
        simulatedOutput: '{ "toolCalls": [{ "tool": "search_contacts", "args": { "name": "Priya" } }, { "tool": "create_calendar_event", "args": { "title": "Q3 Review with Priya", "date": "tomorrow", "time": "15:00" } }, { "tool": "send_email", "args": { "to": "priya@company.com", "subject": "Q3 Review Agenda", "body": "Hi Priya, please find the agenda..." } }] }',
        simulatedDurationMs: 780,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Function calling': 'enabled', 'Tools': '3 available' },
      },
      {
        id: 'tc3', label: 'Tool Detector', type: 'tool',
        description: 'Validates, prioritises and sequences the identified tool calls',
        simulatedInput: '{ "rawToolCalls": [{ "tool": "search_contacts" }, { "tool": "create_calendar_event" }, { "tool": "send_email" }] }',
        simulatedOutput: '{ "ordered": [{ "step": 1, "tool": "search_contacts", "required": true }, { "step": 2, "tool": "create_calendar_event", "deps": ["search_contacts"] }, { "step": 3, "tool": "send_email", "deps": ["search_contacts"] }], "parallelizable": ["step2", "step3"] }',
        simulatedDurationMs: 80,
        failureRate: 0.02,
        metadata: { 'Dependency': 'resolved', 'Parallelism': 'detected', 'Validation': 'schema-checked' },
      },
      {
        id: 'tc4', label: 'API Dispatcher', type: 'api',
        description: 'Executes tool calls against real external APIs (Calendar, Email, Contacts)',
        simulatedInput: '{ "calls": [{ "api": "google_contacts", "query": "Priya" }, { "api": "google_calendar", "event": {...} }, { "api": "gmail", "email": {...} }], "parallel": ["calendar", "email"] }',
        simulatedOutput: '{ "results": [{ "tool": "search_contacts", "result": { "email": "priya.sharma@company.com", "phone": "+91-98xxx" } }, { "tool": "create_calendar_event", "result": { "eventId": "cal-8821", "link": "calendar.google.com/..." } }, { "tool": "send_email", "result": { "messageId": "msg-4491", "status": "sent" } }] }',
        simulatedDurationMs: 1400,
        failureRate: 0.06,
        metadata: { 'APIs': 'Google Workspace', 'Auth': 'OAuth2', 'Parallel': 'step 2+3' },
      },
      {
        id: 'tc5', label: 'Result Collector', type: 'tool',
        description: 'Gathers all API results and structures them for LLM summarisation',
        simulatedInput: '{ "apiResults": [...3 tool results...], "originalRequest": "Set meeting + send email" }',
        simulatedOutput: '{ "summary": { "contactFound": true, "meetingCreated": true, "emailSent": true, "calendarLink": "calendar.google.com/...", "emailId": "msg-4491" }, "allSuccessful": true, "failures": 0 }',
        simulatedDurationMs: 60,
        failureRate: 0.01,
        metadata: { 'Success rate': '100%', 'Failures': '0', 'Retry': 'available' },
      },
      {
        id: 'tc6', label: 'LLM Response Gen', type: 'llm',
        description: 'LLM generates natural language confirmation based on tool execution results',
        simulatedInput: '{ "originalMessage": "Set meeting...", "toolResults": { "meetingCreated": true, "emailSent": true, "calendarLink": "..." } }',
        simulatedOutput: '{ "response": "Done! ✅ I\'ve set up a meeting with Priya Sharma tomorrow at 3:00 PM — [View in Calendar](calendar.google.com/...). I also sent her the Q3 Review agenda via email. She should receive it shortly.", "tone": "helpful", "linksIncluded": true }',
        simulatedDurationMs: 560,
        failureRate: 0.03,
        metadata: { 'Model': 'gpt-4o', 'Links': 'embedded', 'Tone': 'friendly' },
      },
      {
        id: 'tc7', label: 'Final Response', type: 'output',
        description: 'Delivers natural language confirmation with action links to user',
        simulatedInput: '{ "response": "Done! I\'ve set up a meeting...", "links": ["calendar.google.com/..."], "actions": 2 }',
        simulatedOutput: '{ "status": "delivered", "responseId": "tool-7721", "actionsCompleted": 2, "userNotified": true, "latencyMs": 2940 }',
        simulatedDurationMs: 40,
        failureRate: 0,
        metadata: { 'Actions completed': '2', 'Links': 'clickable', 'Delivery': 'WebSocket' },
      },
    ],
    edges: [
      { id: 'tce1', source: 'tc1', target: 'tc2', label: 'user message' },
      { id: 'tce2', source: 'tc2', target: 'tc3', label: 'raw tool calls' },
      { id: 'tce3', source: 'tc3', target: 'tc4', label: 'ordered calls' },
      { id: 'tce4', source: 'tc4', target: 'tc5', label: 'API results' },
      { id: 'tce5', source: 'tc5', target: 'tc6', label: 'structured results' },
      { id: 'tce6', source: 'tc1', target: 'tc6', label: 'original request' },
      { id: 'tce7', source: 'tc6', target: 'tc7', label: 'confirmation text' },
    ],
  },

  // ── 6. Prompt Engineering Pipeline ─────────────────────────────────────────
  {
    id: 'prompt-engineering',
    name: 'Prompt Engineering Pipeline',
    description: 'Automatic prompt optimisation: draft → classify → enhance → test → evaluate → deploy',
    category: 'Advanced',
    realWorldExample: {
      title: 'Auto-improving Customer Support Bot',
      scenario: 'A startup wants better answers from their support AI. Old prompt gives vague answers. New pipeline auto-improves it.',
      userGoal: 'Automatically make AI responses 40% more accurate without manual prompt writing',
      steps: [
        { node: 'Prompt Input', what: 'Old/draft prompt submitted', input: '"Answer customer questions"', output: 'Prompt ready for analysis' },
        { node: 'Prompt Classifier', what: 'Categorises prompt type', input: 'Draft prompt', output: '"Type: task-specific, domain: customer-support"' },
        { node: 'Prompt Enhancer', what: 'AI rewrites the prompt', input: 'Draft + best practices', output: 'Enhanced, structured prompt' },
        { node: 'Prompt Tester', what: 'Tests on 50 sample queries', input: 'Enhanced prompt + test set', output: 'Responses for evaluation' },
        { node: 'Evaluator', what: 'Scores quality metrics', input: '50 test responses', output: 'Accuracy: 87%, Tone: 91%' },
        { node: 'A/B Comparator', what: 'Compares old vs new', input: 'Old + new scores', output: '+31% improvement confirmed' },
        { node: 'Prompt Store', what: 'Saves winning prompt', input: 'Approved prompt', output: 'Prompt deployed to production' },
      ],
      finalResult: 'The AI automatically improved the prompt — customer support accuracy jumped from 56% to 87% with zero manual work.',
    },
    nodes: [
      {
        id: 'pe1', label: 'Prompt Input', type: 'prompt',
        description: 'Accepts raw/draft prompt and metadata for the optimisation pipeline',
        simulatedInput: '{ "draft": "You are a helpful assistant. Answer customer questions politely.", "useCase": "customer_support", "targetModel": "gpt-4o", "version": "v1" }',
        simulatedOutput: '{ "prompt": "You are a helpful assistant. Answer customer questions politely.", "analysisNeeded": true, "estimatedQuality": 0.52, "issues": ["too vague", "no domain specificity", "missing output format"] }',
        simulatedDurationMs: 90,
        failureRate: 0.01,
        metadata: { 'Version': 'v1-draft', 'Use case': 'customer_support', 'Auto-eval': 'enabled' },
      },
      {
        id: 'pe2', label: 'Prompt Classifier', type: 'tool',
        description: 'Classifies prompt type, domain and identifies improvement opportunities',
        simulatedInput: '{ "prompt": "You are a helpful assistant...", "useCase": "customer_support" }',
        simulatedOutput: '{ "type": "role-based", "domain": "customer_service", "taskType": "QA", "issues": ["ambiguous_role", "no_constraints", "no_output_format", "no_tone_spec"], "improvementPotential": 0.71 }',
        simulatedDurationMs: 180,
        failureRate: 0.02,
        metadata: { 'Classifier': 'fine-tuned BERT', 'Issue types': '4 detected', 'Potential': '+71%' },
      },
      {
        id: 'pe3', label: 'Prompt Enhancer', type: 'llm',
        description: 'LLM rewrites and enhances the prompt using best practices',
        simulatedInput: '{ "original": "You are a helpful assistant...", "issues": ["ambiguous_role", "no_constraints"], "bestPractices": ["be specific", "define output format", "set tone", "add examples"] }',
        simulatedOutput: '{ "enhanced": "[ROLE] You are an expert customer support specialist for VIIT Corp with 10 years experience.\\n[TONE] Be empathetic, professional, and solution-focused.\\n[FORMAT] Structure responses as: Problem Acknowledged → Solution → Next Steps.\\n[CONSTRAINTS] Escalate issues involving refunds >₹10,000 to human agents.\\n[EXAMPLE] User: My order is late. AI: I understand how frustrating delays are...", "improvementScore": 0.83 }',
        simulatedDurationMs: 1100,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Best practices': '8 applied', 'Score': '+31pts' },
      },
      {
        id: 'pe4', label: 'Prompt Tester', type: 'tool',
        description: 'Runs enhanced prompt against a 50-query benchmark test set',
        simulatedInput: '{ "prompt": "...[enhanced]...", "testSet": "customer_support_50q", "metrics": ["accuracy", "tone", "helpfulness", "safety"] }',
        simulatedOutput: '{ "ran": 50, "passed": 43, "failed": 7, "results": { "accuracy": 0.87, "tone": 0.91, "helpfulness": 0.88, "safety": 1.0, "avgLatency": "1.2s" } }',
        simulatedDurationMs: 2200,
        failureRate: 0.03,
        metadata: { 'Test set': '50 queries', 'Metrics': '4 scored', 'Benchmark': 'industry standard' },
      },
      {
        id: 'pe5', label: 'Evaluator', type: 'evaluator',
        description: 'Scores all quality metrics and compares against baseline',
        simulatedInput: '{ "testResults": { "accuracy": 0.87, "tone": 0.91 }, "baseline": { "accuracy": 0.56, "tone": 0.64 } }',
        simulatedOutput: '{ "scores": { "accuracy": 0.87, "tone": 0.91, "helpfulness": 0.88, "safety": 1.0 }, "vsBaseline": { "accuracy": "+55%", "tone": "+42%", "overall": "+49%" }, "recommendation": "DEPLOY", "confidence": 0.93 }',
        simulatedDurationMs: 320,
        failureRate: 0.02,
        metadata: { 'Baseline': 'v1 prompt', 'Improvement': '+49%', 'Recommendation': 'DEPLOY' },
      },
      {
        id: 'pe6', label: 'A/B Comparator', type: 'tool',
        description: 'Statistical significance test comparing old vs new prompt performance',
        simulatedInput: '{ "controlScores": [0.52, 0.58, 0.61...], "treatmentScores": [0.84, 0.89, 0.87...], "sampleSize": 50, "alpha": 0.05 }',
        simulatedOutput: '{ "pValue": 0.0003, "significant": true, "winner": "enhanced_prompt", "uplift": 0.31, "confidenceInterval": [0.25, 0.37], "decision": "ship_treatment" }',
        simulatedDurationMs: 240,
        failureRate: 0.02,
        metadata: { 'Test': 'Welch t-test', 'Alpha': '0.05', 'Result': 'significant' },
      },
      {
        id: 'pe7', label: 'Prompt Store', type: 'memory',
        description: 'Persists winning prompt to registry with full versioning and metadata',
        simulatedInput: '{ "prompt": "...[enhanced]...", "version": "v2", "scores": {...}, "decision": "ship_treatment", "useCase": "customer_support" }',
        simulatedOutput: '{ "stored": true, "promptId": "ps-customer-support-v2", "version": "v2", "deployedAt": "2025-01-15T09:00:00Z", "previousVersion": "v1", "rollbackAvailable": true }',
        simulatedDurationMs: 150,
        failureRate: 0.01,
        metadata: { 'Registry': 'PromptHub', 'Version': 'v2', 'Rollback': 'available' },
      },
    ],
    edges: [
      { id: 'pee1', source: 'pe1', target: 'pe2', label: 'draft prompt' },
      { id: 'pee2', source: 'pe2', target: 'pe3', label: 'issues + classification' },
      { id: 'pee3', source: 'pe3', target: 'pe4', label: 'enhanced prompt' },
      { id: 'pee4', source: 'pe4', target: 'pe5', label: 'test results' },
      { id: 'pee5', source: 'pe5', target: 'pe6', label: 'scores vs baseline' },
      { id: 'pee6', source: 'pe6', target: 'pe7', label: 'deploy decision' },
      { id: 'pee7', source: 'pe3', target: 'pe7', label: 'winning prompt' },
    ],
  },

  // ── 7. Evaluation Pipeline ──────────────────────────────────────────────────
  {
    id: 'evaluation-pipeline',
    name: 'Evaluation Pipeline',
    description: 'Output quality scoring: generate → quality check → multi-metric score → feedback loop → metrics dashboard',
    category: 'Quality',
    realWorldExample: {
      title: 'AI Exam Answer Grader',
      scenario: 'A university uses AI to grade 500 student essays. The evaluation pipeline scores accuracy, originality, and flags potential plagiarism.',
      userGoal: 'Grade 500 essays fairly, consistently, and 10x faster than manual grading',
      steps: [
        { node: 'Model Output', what: 'Student essay received', input: 'Essay text + question', output: 'Ready for evaluation' },
        { node: 'Quality Check', what: 'Basic validity checks', input: 'Essay text', output: 'Length OK, no gibberish' },
        { node: 'Metric Scorer', what: 'AI scores all dimensions', input: 'Essay + rubric', output: 'Accuracy: 78, Clarity: 82, Depth: 71' },
        { node: 'Hallucination Check', what: 'Detects false claims', input: 'Essay facts', output: '2 unverified claims flagged' },
        { node: 'BLEU/ROUGE Score', what: 'Compares vs reference answer', input: 'Essay + model answer', output: 'BLEU: 0.73, ROUGE-L: 0.81' },
        { node: 'Feedback Generator', what: 'Creates student feedback', input: 'All scores', output: 'Personalised 3-line feedback' },
        { node: 'Metrics Dashboard', what: 'Updates class statistics', input: 'Score + feedback', output: '✅ Grade stored, dashboard updated' },
      ],
      finalResult: 'All 500 essays graded in 3 hours with consistent scoring, detailed feedback, and a class analytics dashboard.',
    },
    nodes: [
      {
        id: 'ev1', label: 'Model Output', type: 'llm',
        description: 'Generates model answer to be evaluated against ground truth',
        simulatedInput: '{ "question": "Explain the transformer architecture and its advantages over RNNs", "context": "Deep learning exam Q4", "model": "gpt-4o", "studentId": "st-1142" }',
        simulatedOutput: '{ "answer": "The Transformer architecture, introduced in \'Attention is All You Need\' (2017), uses self-attention mechanisms to process entire sequences in parallel. Unlike RNNs which process tokens sequentially, Transformers can capture long-range dependencies efficiently. Key advantages: 1) Parallel processing enables faster training, 2) Self-attention handles variable-length contexts, 3) Positional encodings preserve sequence order without recurrence.", "wordCount": 72, "tokensUsed": 98 }',
        simulatedDurationMs: 1400,
        failureRate: 0.04,
        metadata: { 'Model': 'gpt-4o', 'Question type': 'conceptual', 'Word count': '72' },
      },
      {
        id: 'ev2', label: 'Quality Check', type: 'evaluator',
        description: 'Basic checks: length, format, non-emptiness, language validity',
        simulatedInput: '{ "output": "The Transformer architecture...", "minWords": 50, "maxWords": 500, "language": "en" }',
        simulatedOutput: '{ "valid": true, "wordCount": 72, "language": "en", "hasStructure": true, "isEmpty": false, "flags": [], "passedChecks": 5, "failedChecks": 0 }',
        simulatedDurationMs: 80,
        failureRate: 0.01,
        metadata: { 'Checks': '5 run', 'Min words': '50', 'Max words': '500' },
      },
      {
        id: 'ev3', label: 'Metric Scorer', type: 'evaluator',
        description: 'Multi-dimensional quality scoring using LLM-as-judge approach',
        simulatedInput: '{ "output": "The Transformer architecture...", "rubric": { "accuracy": "factual correctness", "clarity": "explanation quality", "depth": "technical depth", "relevance": "question alignment" } }',
        simulatedOutput: '{ "scores": { "accuracy": 88, "clarity": 84, "depth": 79, "relevance": 92 }, "overall": 86, "grade": "B+", "justifications": { "accuracy": "Correctly identifies parallel processing advantage", "depth": "Could mention multi-head attention" } }',
        simulatedDurationMs: 880,
        failureRate: 0.03,
        metadata: { 'Rubric': '4 dimensions', 'Judge model': 'gpt-4o', 'Scale': '0-100' },
      },
      {
        id: 'ev4', label: 'Hallucination Check', type: 'evaluator',
        description: 'Detects factual errors and unverified claims in model output',
        simulatedInput: '{ "output": "The Transformer architecture, introduced in \'Attention is All You Need\' (2017)...", "groundTruth": "textbook", "checkClaims": true }',
        simulatedOutput: '{ "hallucinations": 0, "unverifiedClaims": 1, "factualErrors": 0, "claimsChecked": 8, "suspiciousClaims": [{ "claim": "2017 paper", "status": "verified", "source": "Vaswani et al. 2017" }], "trustScore": 0.94 }',
        simulatedDurationMs: 640,
        failureRate: 0.03,
        metadata: { 'Claims checked': '8', 'Method': 'NLI + search', 'Trust score': '0.94' },
      },
      {
        id: 'ev5', label: 'BLEU/ROUGE Score', type: 'tool',
        description: 'Calculates NLP similarity scores against reference answers',
        simulatedInput: '{ "hypothesis": "The Transformer architecture uses self-attention mechanisms...", "reference": "Transformers use attention to model dependencies regardless of distance in sequences...", "metrics": ["BLEU", "ROUGE-L", "BERTScore"] }',
        simulatedOutput: '{ "BLEU": 0.71, "ROUGE-L": 0.79, "BERTScore": 0.88, "semanticSimilarity": 0.84, "interpretation": "high similarity to reference answer" }',
        simulatedDurationMs: 280,
        failureRate: 0.02,
        metadata: { 'Metrics': 'BLEU + ROUGE-L + BERTScore', 'Reference': 'expert answer', 'BLEU': '0.71' },
      },
      {
        id: 'ev6', label: 'Feedback Generator', type: 'llm',
        description: 'Generates personalised, actionable feedback based on all evaluation scores',
        simulatedInput: '{ "scores": { "accuracy": 88, "clarity": 84, "BLEU": 0.71 }, "grade": "B+", "weakAreas": ["depth"], "studentId": "st-1142" }',
        simulatedOutput: '{ "feedback": "Good understanding of Transformer fundamentals! You correctly identified parallel processing as a key advantage. To reach an A, expand on multi-head attention and how positional encodings work mathematically. Your explanation of RNN comparison was clear.", "actionItems": ["Study multi-head attention in detail", "Add mathematical notation"], "encouragement": "Strong conceptual grasp — great start!" }',
        simulatedDurationMs: 760,
        failureRate: 0.03,
        metadata: { 'Tone': 'constructive', 'Length': '3 sentences', 'Personalized': 'true' },
      },
      {
        id: 'ev7', label: 'Metrics Dashboard', type: 'monitor',
        description: 'Stores scores, updates real-time analytics dashboard and class statistics',
        simulatedInput: '{ "studentId": "st-1142", "scores": {...}, "grade": "B+", "feedback": "...", "evalTimestamp": "2025-01-15T..." }',
        simulatedOutput: '{ "stored": true, "evalId": "eval-st1142-q4", "classStats": { "avgScore": 74.2, "passRate": 0.82, "commonWeakArea": "mathematical depth" }, "dashboardUpdated": true, "instructorAlerted": false }',
        simulatedDurationMs: 180,
        failureRate: 0.02,
        metadata: { 'Dashboard': 'real-time', 'Class size': '500', 'Alerts': 'threshold-based' },
      },
    ],
    edges: [
      { id: 'eve1', source: 'ev1', target: 'ev2', label: 'model output' },
      { id: 'eve2', source: 'ev2', target: 'ev3', label: 'validated output' },
      { id: 'eve3', source: 'ev2', target: 'ev4', label: 'text for fact-check' },
      { id: 'eve4', source: 'ev2', target: 'ev5', label: 'text for NLP scoring' },
      { id: 'eve5', source: 'ev3', target: 'ev6', label: 'rubric scores' },
      { id: 'eve6', source: 'ev4', target: 'ev6', label: 'hallucination report' },
      { id: 'eve7', source: 'ev5', target: 'ev6', label: 'BLEU/ROUGE scores' },
      { id: 'eve8', source: 'ev6', target: 'ev7', label: 'feedback + scores' },
    ],
  },

  // ── 8. LLMOps Pipeline ──────────────────────────────────────────────────────
  {
    id: 'llmops-pipeline',
    name: 'LLMOps Pipeline',
    description: 'Production MLOps: model serving → monitoring → logging → drift detection → retraining trigger',
    category: 'Ops',
    realWorldExample: {
      title: 'Production AI Chatbot Operations',
      scenario: 'A company\'s AI chatbot starts giving outdated answers 3 months after launch. The LLMOps pipeline detects this and automatically triggers retraining.',
      userGoal: 'Keep the AI chatbot accurate and up-to-date with zero manual intervention',
      steps: [
        { node: 'Model Serving', what: 'AI answers user queries', input: 'User queries in production', output: 'Responses served to thousands of users' },
        { node: 'API Gateway', what: 'Routes and rate-limits traffic', input: 'Raw API traffic', output: 'Filtered, authenticated requests' },
        { node: 'Monitoring Agent', what: 'Watches performance metrics', input: 'Response data stream', output: 'Latency: 1.8s, Error rate: 0.8%' },
        { node: 'Logging System', what: 'Stores every interaction', input: 'All requests + responses', output: 'Logs stored, searchable' },
        { node: 'Drift Detector', what: 'Detects quality degradation', input: 'Recent 1000 responses', output: 'ALERT: accuracy dropped 12% this week' },
        { node: 'Retraining Trigger', what: 'Decides if retraining needed', input: 'Drift metrics', output: 'Trigger: fine-tune on new data' },
        { node: 'Model Registry', what: 'Stores new model version', input: 'Retrained model', output: 'v2.3 staged for A/B test' },
      ],
      finalResult: 'The system detected quality drop automatically and triggered retraining — chatbot quality restored within 6 hours, zero downtime.',
    },
    nodes: [
      {
        id: 'lo1', label: 'Model Serving', type: 'api',
        description: 'Production LLM serving layer handling inference requests',
        simulatedInput: '{ "requests": 2847, "model": "gpt-4o-finetune-v2.2", "avgTokensPerRequest": 312, "timeWindow": "1min" }',
        simulatedOutput: '{ "served": 2847, "avgLatencyMs": 1820, "p99LatencyMs": 3200, "errorRate": 0.008, "tokensServed": 889464, "cost": "$0.89" }',
        simulatedDurationMs: 200,
        failureRate: 0.02,
        metadata: { 'Model': 'gpt-4o-ft-v2.2', 'Replicas': '8', 'GPU': 'A100 × 4' },
      },
      {
        id: 'lo2', label: 'API Gateway', type: 'api',
        description: 'Rate limiting, authentication and request routing layer',
        simulatedInput: '{ "inboundRPS": 48, "authMethod": "JWT", "rateLimitPerUser": "60/min", "loadBalancer": "round-robin" }',
        simulatedOutput: '{ "authenticated": 2847, "rateLimited": 12, "routed": 2835, "avgRouteMs": 4, "blockedIPs": 2, "healthCheck": "green" }',
        simulatedDurationMs: 80,
        failureRate: 0.01,
        metadata: { 'RPS': '48', 'Auth': 'JWT', 'Rate limit': '60/min/user' },
      },
      {
        id: 'lo3', label: 'Monitoring Agent', type: 'monitor',
        description: 'Real-time metrics collection for latency, throughput and error rates',
        simulatedInput: '{ "metrics": ["latency_p50", "latency_p99", "error_rate", "throughput", "token_cost"], "interval": "10s", "alertThresholds": { "latency_p99": 5000, "error_rate": 0.05 } }',
        simulatedOutput: '{ "latency_p50": 1820, "latency_p99": 3200, "error_rate": 0.008, "throughput_rps": 47, "token_cost_per_min": "$0.89", "healthStatus": "healthy", "alertsTriggered": 0 }',
        simulatedDurationMs: 120,
        failureRate: 0.01,
        metadata: { 'Interval': '10s', 'Metrics': '8 tracked', 'Alerts': 'PagerDuty' },
      },
      {
        id: 'lo4', label: 'Logging System', type: 'memory',
        description: 'Structured logging of all inference requests, responses and metadata',
        simulatedInput: '{ "batchSize": 2847, "logLevel": "info", "fields": ["request", "response", "latency", "userId", "modelVersion", "cost"] }',
        simulatedOutput: '{ "logsWritten": 2847, "storageUsed": "14.2 MB", "indexUpdated": true, "retentionDays": 90, "searchable": true, "logId": "log-batch-20250115-1410" }',
        simulatedDurationMs: 340,
        failureRate: 0.02,
        metadata: { 'Storage': 'Elasticsearch', 'Retention': '90 days', 'Volume': '14.2MB/min' },
      },
      {
        id: 'lo5', label: 'Drift Detector', type: 'evaluator',
        description: 'Statistical analysis detecting model performance drift over time',
        simulatedInput: '{ "recentLogs": "last_1000_responses", "baseline": "week_1_performance", "metrics": ["accuracy", "user_satisfaction", "hallucination_rate"] }',
        simulatedOutput: '{ "driftDetected": true, "metrics": { "accuracy": { "baseline": 0.91, "current": 0.79, "delta": -0.12 }, "userSatisfaction": { "baseline": 4.3, "current": 3.7, "delta": -0.6 } }, "severity": "medium", "recommendation": "retrain_on_recent_data" }',
        simulatedDurationMs: 920,
        failureRate: 0.03,
        metadata: { 'Window': 'last 1000', 'Baseline': 'week 1', 'Drift': '-12% accuracy' },
      },
      {
        id: 'lo6', label: 'Retraining Trigger', type: 'tool',
        description: 'Evaluates drift severity and triggers automated fine-tuning job if needed',
        simulatedInput: '{ "drift": { "accuracy": -0.12, "severity": "medium" }, "thresholds": { "retrain_at": -0.08 }, "dataAvailable": "recent_2000_examples" }',
        simulatedOutput: '{ "decision": "RETRAIN", "reason": "accuracy drift -12% exceeds threshold -8%", "trainingJob": { "id": "ft-job-20250115", "data": "recent_2000_examples", "baseModel": "gpt-4o-ft-v2.2", "estimatedTime": "4h" } }',
        simulatedDurationMs: 180,
        failureRate: 0.02,
        metadata: { 'Threshold': '-8% accuracy', 'Training data': '2000 examples', 'Job': 'auto-triggered' },
      },
      {
        id: 'lo7', label: 'Model Registry', type: 'memory',
        description: 'Stores, versions and manages all model checkpoints with A/B staging',
        simulatedInput: '{ "newModelVersion": "v2.3", "trainingJobId": "ft-job-20250115", "validationScore": 0.93, "compareWith": "v2.2" }',
        simulatedOutput: '{ "registered": true, "modelId": "gpt-4o-ft-v2.3", "status": "staged_for_ab_test", "vsBaseline": { "accuracy": "+14%", "latency": "-2%" }, "rolloutPlan": "10%_traffic_first", "rollbackVersion": "v2.2" }',
        simulatedDurationMs: 240,
        failureRate: 0.01,
        metadata: { 'Version': 'v2.3', 'Status': 'A/B staged', 'Rollback': 'v2.2 available' },
      },
    ],
    edges: [
      { id: 'loe1', source: 'lo1', target: 'lo2', label: 'inference traffic' },
      { id: 'loe2', source: 'lo2', target: 'lo3', label: 'routed requests' },
      { id: 'loe3', source: 'lo2', target: 'lo4', label: 'all requests' },
      { id: 'loe4', source: 'lo3', target: 'lo5', label: 'metrics stream' },
      { id: 'loe5', source: 'lo4', target: 'lo5', label: 'response logs' },
      { id: 'loe6', source: 'lo5', target: 'lo6', label: 'drift report' },
      { id: 'loe7', source: 'lo6', target: 'lo7', label: 'new model' },
      { id: 'loe8', source: 'lo7', target: 'lo1', label: 'updated model v2.3' },
    ],
  },
];
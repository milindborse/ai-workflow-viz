# AI Workflow Studio v2.0 — RS-FE-01

**AI Workflow Test Automation Frontend MVP**  
Team: Milind Borse (Frontend Lead), Atmaja Howal, Shreya Sonone, Meet Agrawal

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ → https://nodejs.org
- npm v8+

### Steps

```bash
# 1. Enter the project folder
cd ai-workflow-viz

# 2. Install dependencies (takes ~1-2 min)
npm install

# 3. Start dev server
npm start
```

Opens at **http://localhost:3000**

---

## 📦 Production Build

```bash
npm run build
```

Outputs to `/build` — deploy anywhere (Netlify, Vercel, GitHub Pages).

---

## ✨ Features

### Workflow Studio (Main Page)
- **React Flow canvas** — interactive DAG with drag & drop nodes
- **3 AI Pipelines** — LLM Chat, RAG Retrieval, AI Agent Loop
- **Play / Pause / Reset** execution simulation
- **Speed control** — 0.5x, 1x, 2x, 4x
- **Animated edges** — data flow highlighted during execution
- **MiniMap + Controls** — navigation built in

### Node Details Panel (Right Side)
- Click any node to open: Info / I/O / Logs / Metadata tabs
- Shows real simulated **Input JSON** and **Output JSON**
- Execution time, status badge, failure rate

### Execution Timeline (Bottom — draggable)
- Step-by-step logs generated from the actual simulation
- Each step shows node label, status, duration, and all log lines
- Drag the top border to resize the panel

### Export
- **Export Workflow JSON** — downloads the workflow definition
- **Export Execution Logs** — downloads a `.txt` log file

### Version Comparison 🔥
- Run the workflow multiple times
- Click **Compare Runs** to open a modal
- See time differences and step-by-step breakdown side by side

---

## 🗂 Project Structure

```
src/
├── data/
│   └── workflowDefs.ts      # Workflow definitions + node types
├── engine/
│   └── simulator.ts         # Simulation engine (topo sort, async steps)
├── components/
│   ├── Navbar.tsx            # Top navigation
│   ├── WorkflowStudio.tsx    # Main page with React Flow canvas
│   ├── CustomNode.tsx        # React Flow custom node component
│   ├── NodeDetailsPanel.tsx  # Right panel — node inspection
│   ├── TimelinePanel.tsx     # Bottom panel — execution logs
│   ├── VersionCompare.tsx    # Run comparison modal
│   ├── Dashboard.tsx         # Stats dashboard
│   ├── Metrics.tsx           # Performance metrics
│   └── About.tsx             # Team & objectives
├── App.tsx                   # Root + router
├── index.css                 # Global styles + animations
└── index.tsx                 # Entry point
```

---

## 🎨 Design System

- **Theme**: Clean white / light — professional SaaS aesthetic
- **Font Display**: Space Grotesk
- **Font Body**: Plus Jakarta Sans
- **Font Mono**: Fira Code
- **Primary**: `#6366F1` (Indigo)
- **Secondary**: `#8B5CF6` (Violet)
- **Success**: `#10B981` (Emerald)
- **Warning**: `#F59E0B` (Amber)
- **Danger**: `#EF4444` (Red)

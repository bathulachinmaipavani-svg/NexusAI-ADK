
# NexusAI: Multi-Agent Productivity Orchestrator

![NexusAI Banner](https://img.shields.io/badge/Google-ADK-blue?style=for-the-badge&logo=google)
![Gemini](https://img.shields.io/badge/Gemini-Flash-orange?style=for-the-badge&logo=google-gemini)
![Looker Studio](https://img.shields.io/badge/Analytics-Looker%20Studio-green?style=for-the-badge&logo=google-analytics)

NexusAI is a state-of-the-art Multi-Agent Productivity Assistant built for the 2026 Hackathon. It leverages the **Google Agent Development Kit (ADK)** to coordinate specialized AI agents that manage your tasks, schedule, and knowledge, while providing actionable productivity insights via **Looker Studio**.

## 🚀 Key Features

- **Agentic Orchestration**: A central "Orchestrator" agent that intelligently routes user requests to specialized sub-agents.
- **Specialized Sub-Agents**:
    - **TaskManager**: Precise to-do list management and status tracking.
    - **CalendarManager**: Seamless scheduling and event coordination.
    - **NotesManager**: Instant knowledge capture and retrieval.
    - **AnalyticsAgent**: Bridges the gap between actions and insights.
- **Data-Driven Insights**: Direct integration with **Looker Studio**. Export your activity logs to CSV and visualize your productivity trends in real-time.
- **Gemini-Powered**: Optimized for **Gemini Flash** for high-speed, low-latency agentic reasoning.
- **Premium UI**: A sleek, "Glassmorphic" React dashboard for a modern user experience.

## 🏗️ Architecture

```mermaid
graph TD
    User[User Interface] --> Orchestrator[Orchestrator Agent]
    Orchestrator --> TM[Task Manager Agent]
    Orchestrator --> CM[Calendar Manager Agent]
    Orchestrator --> NM[Notes Manager Agent]
    Orchestrator --> AA[Analytics Agent]
    
    TM --> DB[(SQLite Database)]
    CM --> DB
    NM --> DB
    AA --> DB
    
    AA --> CSV[CSV Export]
    CSV --> Looker[Looker Studio Dashboard]
```

## 🛠️ Tech Stack

- **Framework**: Google Agent Development Kit (ADK)
- **AI Models**: Gemini Flash (via Google AI Studio)
- **Frontend**: React.js + Vite + Framer Motion
- **Backend**: Python (ADK Service) + Node.js (Express API)
- **Database**: SQLite
- **Analytics**: Looker Studio

## 🚦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- Python (3.9+)
- Google AI Studio API Key

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/bathulachinmaipavani-svg/NexusAI-ADK.git
cd NexusAI-ADK

# Setup Environment
echo "GOOGLE_API_KEY=your_api_key_here" > .env
echo "GOOGLE_GENAI_USE_VERTEXAI=0" >> .env
```

### 3. Running the Agents
```bash
cd adk_agents
adk web
```

### 4. Running the Dashboard
```bash
cd client
npm install
npm run dev
```

## 📊 Analytics Setup
1. Ask the Assistant: *"Export my data for Looker Studio."*
2. Download the generated CSVs from the `analytics/` folder.
3. Upload them to [Looker Studio](https://lookerstudio.google.com/) to see your personal productivity dashboard.

---

Built with ❤️ for the Google ADK Hackathon 2026.

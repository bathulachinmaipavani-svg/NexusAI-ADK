
# ADK Multi-Agent Productivity Assistant

A premium, multi-agent AI system built with **Google Agent Development Kit (ADK)** and integrated with **Looker Studio** for productivity analytics.

## Features
- **Orchestrator Agent**: Dynamically routes requests to specialized sub-agents.
- **Task & Calendar Agent**: Manages your schedule and to-do list using SQLite.
- **Information Agent**: Handles notes and knowledge retrieval.
- **Looker Studio Integration**: Exports system activity and productivity data to CSV for visualization.
- **Premium UI**: Dark-mode, glassmorphic interface with real-time agent feedback.

## Tech Stack
- **AI**: Google ADK, Gemini 1.5 Flash.
- **Backend**: Node.js, Express, SQLite.
- **Frontend**: React, Vite, Framer Motion, Lucide Icons.
- **Analytics**: Looker Studio (via CSV pipeline).

## Setup Instructions

1. **Clone the repository** (if applicable).
2. **Install Dependencies**:
   ```bash
   npm run install:all
   ```
3. **Configure Environment**:
   - Create a `server/.env` file.
   - Add your `GEMINI_API_KEY`.
4. **Initialize Database**:
   ```bash
   npm run setup
   ```
5. **Start the System**:
   - Start Server: `npm run start:server`
   - Start Client: `npm run start:client`

## Looker Studio Integration
- Click the **Looker Export** button in the UI to generate `analytics/tasks.csv` and `analytics/activity.csv`.
- Upload these files to **Google Sheets** or directly to **Looker Studio** as a CSV data source to visualize your productivity trends.

## Hackathon Goal
Demonstrates coordination between agents, tools, and data to complete real-world workflows in a high-performance, visually stunning package.

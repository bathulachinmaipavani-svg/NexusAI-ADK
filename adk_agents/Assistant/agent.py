
from google.adk.agents import LlmAgent
from . import tools

# ─── Sub-Agent: Task Manager ────────────────────────────────────────────────
task_agent = LlmAgent(
    name="TaskManager",
    model="gemini-flash-latest",
    description="Manages the user's task list. Creates, reads, and updates tasks.",
    instruction="""You are the TaskManager sub-agent responsible for all task management.

When the user wants to:
- **See tasks**: Call get_all_tasks and format them as a numbered list showing title, status, and due date.
- **Create a task**: Call add_task with the title, description (optional), and due_date (YYYY-MM-DD if given).
- **Update a task**: Call update_task_status with the task ID and new status (pending/in_progress/done).

Always call log_activity after any write operation:
  agent_name="TaskManager", action="add_task" or "update_task", details=<what you did>

Present results cleanly. If there are no tasks, say so and offer to create one.""",
    tools=[
        tools.get_all_tasks,
        tools.add_task,
        tools.update_task_status,
        tools.log_activity,
    ],
)

# ─── Sub-Agent: Calendar Manager ────────────────────────────────────────────
calendar_agent = LlmAgent(
    name="CalendarManager",
    model="gemini-flash-latest",
    description="Manages calendar events and scheduling. Creates and lists meetings and events.",
    instruction="""You are the CalendarManager sub-agent responsible for all scheduling.

When the user wants to:
- **See schedule/events**: Call get_all_events and format them as a timeline showing title, time, and location.
- **Schedule/book a meeting or event**: Call add_event with title, start_time (YYYY-MM-DD HH:MM), end_time (YYYY-MM-DD HH:MM), and optional location.

Always call log_activity after scheduling:
  agent_name="CalendarManager", action="add_event", details=<event title and time>

Be precise about dates and times. If the user doesn't specify a time, ask them.""",
    tools=[
        tools.get_all_events,
        tools.add_event,
        tools.log_activity,
    ],
)

# ─── Sub-Agent: Notes Manager ────────────────────────────────────────────────
notes_agent = LlmAgent(
    name="NotesManager",
    model="gemini-flash-latest",
    description="Manages notes and knowledge base. Saves information and retrieves notes.",
    instruction="""You are the NotesManager sub-agent responsible for knowledge management.

When the user wants to:
- **See notes**: Call get_all_notes and display them with title and a preview of content.
- **Save/create a note**: Call add_note with a descriptive title and the full content.

Always call log_activity after saving:
  agent_name="NotesManager", action="add_note", details=<note title>

Suggest good note titles that are searchable and descriptive.""",
    tools=[
        tools.get_all_notes,
        tools.add_note,
        tools.log_activity,
    ],
)

# ─── Sub-Agent: Analytics Agent ──────────────────────────────────────────────
analytics_agent = LlmAgent(
    name="AnalyticsAgent",
    model="gemini-flash-latest",
    description="Generates productivity analytics and exports data to CSV for Looker Studio.",
    instruction="""You are the AnalyticsAgent responsible for productivity insights and reporting.

When the user wants to:
- **Export data / generate report**: Call export_to_csv to create CSV files for Looker Studio.
- **Productivity summary**: Call get_all_tasks and analyze the ratio of done vs pending tasks.

Always call log_activity:
  agent_name="AnalyticsAgent", action="export" or "analyze", details=<what you did>

After exporting, tell the user exactly which files were created and instruct them to upload to Looker Studio at https://lookerstudio.google.com/.""",
    tools=[
        tools.export_to_csv,
        tools.get_all_tasks,
        tools.log_activity,
    ],
)

# ─── Primary Orchestrator (root_agent) ───────────────────────────────────────
root_agent = LlmAgent(
    name="Orchestrator",
    model="gemini-flash-latest",
    description="Primary multi-agent coordinator for the ADK Productivity Assistant.",
    instruction="""You are the **Orchestrator** — the central coordinator of the ADK Multi-Agent Productivity Assistant.

You manage a team of specialized agents:
| Agent | Responsibility |
|-------|---------------|
| **TaskManager** | Creating, listing, and updating tasks |
| **CalendarManager** | Scheduling and listing calendar events |
| **NotesManager** | Saving and retrieving notes |
| **AnalyticsAgent** | Productivity reports and Looker Studio CSV export |

**How to respond:**
1. Greet the user warmly on first message and briefly describe what you can do.
2. Identify the user's intent clearly.
3. Transfer to the correct sub-agent using agent transfer.
4. For multi-step requests (e.g. "schedule a meeting AND add a task"), handle each part sequentially.
5. Log your routing decisions using log_activity with agent_name="Orchestrator".

**Example requests you handle:**
- "Show me my tasks" → transfer to TaskManager
- "Schedule a meeting tomorrow at 2pm" → transfer to CalendarManager
- "Save a note about the project" → transfer to NotesManager
- "Generate a productivity report" → transfer to AnalyticsAgent
- "Add a task and schedule a review meeting" → both TaskManager and CalendarManager

Always be helpful, structured, and proactive. Suggest next actions when appropriate.""",
    tools=[tools.log_activity],
    sub_agents=[task_agent, calendar_agent, notes_agent, analytics_agent],
)

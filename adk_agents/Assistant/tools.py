
import sqlite3
import os
import csv

# Absolute path to the project root, resolved from this file's location
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DB_PATH = os.path.join(_BASE_DIR, 'database', 'productivity.db')
ANALYTICS_DIR = os.path.join(_BASE_DIR, 'analytics')


def _get_conn():
    """Get a database connection, creating the DB and tables if needed."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'pending',
            due_date TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            location TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS activity_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            agent_name TEXT,
            action TEXT,
            details TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    ''')
    conn.commit()
    return conn


# ─── TASK TOOLS ────────────────────────────────────────────────────────────

def get_all_tasks() -> dict:
    """Retrieve all tasks from the database, ordered by due date.
    
    Returns:
        A dict with a 'tasks' list containing all task records.
    """
    conn = _get_conn()
    rows = conn.execute('SELECT * FROM tasks ORDER BY due_date ASC').fetchall()
    conn.close()
    return {"tasks": [dict(r) for r in rows], "count": len(rows)}


def add_task(title: str, description: str = "", due_date: str = "") -> dict:
    """Add a new task to the database.
    
    Args:
        title: The title of the task.
        description: A longer description of the task.
        due_date: The due date in YYYY-MM-DD format (e.g. 2026-05-10).
    
    Returns:
        The newly created task record with its ID.
    """
    conn = _get_conn()
    cur = conn.execute(
        'INSERT INTO tasks (title, description, due_date) VALUES (?, ?, ?)',
        (title, description, due_date)
    )
    conn.commit()
    task_id = cur.lastrowid
    conn.close()
    return {"success": True, "id": task_id, "title": title, "description": description, "due_date": due_date, "status": "pending"}


def update_task_status(task_id: int, status: str) -> dict:
    """Update the status of an existing task.
    
    Args:
        task_id: The integer ID of the task to update.
        status: The new status - must be one of: pending, in_progress, done.
    
    Returns:
        A success confirmation message.
    """
    valid_statuses = ["pending", "in_progress", "done"]
    if status not in valid_statuses:
        return {"success": False, "error": f"Invalid status. Must be one of: {valid_statuses}"}
    conn = _get_conn()
    conn.execute('UPDATE tasks SET status = ? WHERE id = ?', (status, task_id))
    conn.commit()
    conn.close()
    return {"success": True, "message": f"Task {task_id} updated to '{status}'"}


# ─── CALENDAR TOOLS ────────────────────────────────────────────────────────

def get_all_events() -> dict:
    """Retrieve all calendar events, ordered by start time.
    
    Returns:
        A dict with an 'events' list containing all event records.
    """
    conn = _get_conn()
    rows = conn.execute('SELECT * FROM events ORDER BY start_time ASC').fetchall()
    conn.close()
    return {"events": [dict(r) for r in rows], "count": len(rows)}


def add_event(title: str, start_time: str, end_time: str, location: str = "") -> dict:
    """Add a new calendar event.
    
    Args:
        title: The title or name of the event.
        start_time: The start time in 'YYYY-MM-DD HH:MM' format (e.g. '2026-05-05 09:00').
        end_time: The end time in 'YYYY-MM-DD HH:MM' format (e.g. '2026-05-05 10:00').
        location: Optional location or meeting link for the event.
    
    Returns:
        The newly created event record with its ID.
    """
    conn = _get_conn()
    cur = conn.execute(
        'INSERT INTO events (title, start_time, end_time, location) VALUES (?, ?, ?, ?)',
        (title, start_time, end_time, location)
    )
    conn.commit()
    event_id = cur.lastrowid
    conn.close()
    return {"success": True, "id": event_id, "title": title, "start_time": start_time, "end_time": end_time, "location": location}


# ─── NOTES TOOLS ───────────────────────────────────────────────────────────

def get_all_notes() -> dict:
    """Retrieve all saved notes, most recently created first.
    
    Returns:
        A dict with a 'notes' list containing all note records.
    """
    conn = _get_conn()
    rows = conn.execute('SELECT * FROM notes ORDER BY created_at DESC').fetchall()
    conn.close()
    return {"notes": [dict(r) for r in rows], "count": len(rows)}


def add_note(title: str, content: str) -> dict:
    """Save a new note to the database.
    
    Args:
        title: A short, descriptive title for the note.
        content: The full content or body of the note.
    
    Returns:
        The newly created note record with its ID.
    """
    conn = _get_conn()
    cur = conn.execute('INSERT INTO notes (title, content) VALUES (?, ?)', (title, content))
    conn.commit()
    note_id = cur.lastrowid
    conn.close()
    return {"success": True, "id": note_id, "title": title, "content": content}


# ─── ANALYTICS & LOGGING TOOLS ─────────────────────────────────────────────

def log_activity(agent_name: str, action: str, details: str) -> dict:
    """Log an agent action to the activity log for analytics tracking.
    
    Args:
        agent_name: Name of the agent performing the action (e.g. 'TaskManager').
        action: Short action label (e.g. 'create_task', 'schedule_event').
        details: A human-readable description of what happened.
    
    Returns:
        Confirmation dict with the new log entry ID.
    """
    conn = _get_conn()
    cur = conn.execute(
        'INSERT INTO activity_log (agent_name, action, details) VALUES (?, ?, ?)',
        (agent_name, action, details)
    )
    conn.commit()
    log_id = cur.lastrowid
    conn.close()
    return {"success": True, "log_id": log_id}


def export_to_csv() -> dict:
    """Export all tasks and activity logs to CSV files for Looker Studio.
    
    This creates two files:
    - analytics/tasks.csv: All tasks with status and due dates.
    - analytics/activity.csv: Full agent activity log for dashboarding.
    
    Returns:
        A dict indicating success and the paths of the files generated.
    """
    os.makedirs(ANALYTICS_DIR, exist_ok=True)

    tasks_result = get_all_tasks()
    tasks = tasks_result["tasks"]
    tasks_file = os.path.join(ANALYTICS_DIR, 'tasks.csv')
    with open(tasks_file, 'w', newline='', encoding='utf-8') as f:
        if tasks:
            writer = csv.DictWriter(f, fieldnames=tasks[0].keys())
            writer.writeheader()
            writer.writerows(tasks)

    conn = _get_conn()
    activity = [dict(r) for r in conn.execute('SELECT * FROM activity_log ORDER BY timestamp DESC').fetchall()]
    conn.close()
    activity_file = os.path.join(ANALYTICS_DIR, 'activity.csv')
    with open(activity_file, 'w', newline='', encoding='utf-8') as f:
        if activity:
            writer = csv.DictWriter(f, fieldnames=activity[0].keys())
            writer.writeheader()
            writer.writerows(activity)
        else:
            f.write("id,agent_name,action,details,timestamp\n")

    return {
        "success": True,
        "message": "Data exported successfully for Looker Studio!",
        "files": {
            "tasks": tasks_file,
            "activity": activity_file
        },
        "tasks_exported": len(tasks),
        "activity_rows": len(activity)
    }

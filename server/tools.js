
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database/productivity.db');

function getDb() {
    return new sqlite3.Database(dbPath);
}

const tools = {
    get_tasks: () => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.all('SELECT * FROM tasks ORDER BY due_date ASC', [], (err, rows) => {
                db.close();
                if (err) reject(err);
                else resolve(rows);
            });
        });
    },
    add_task: ({ title, description, due_date }) => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.run('INSERT INTO tasks (title, description, due_date) VALUES (?, ?, ?)', [title, description, due_date], function(err) {
                db.close();
                if (err) reject(err);
                else resolve({ id: this.lastID, title, status: 'pending' });
            });
        });
    },
    get_events: () => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.all('SELECT * FROM events ORDER BY start_time ASC', [], (err, rows) => {
                db.close();
                if (err) reject(err);
                else resolve(rows);
            });
        });
    },
    add_event: ({ title, start_time, end_time, location }) => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.run('INSERT INTO events (title, start_time, end_time, location) VALUES (?, ?, ?, ?)', [title, start_time, end_time, location], function(err) {
                db.close();
                if (err) reject(err);
                else resolve({ id: this.lastID, title });
            });
        });
    },
    get_notes: () => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.all('SELECT * FROM notes ORDER BY created_at DESC', [], (err, rows) => {
                db.close();
                if (err) reject(err);
                else resolve(rows);
            });
        });
    },
    add_note: ({ title, content }) => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.run('INSERT INTO notes (title, content) VALUES (?, ?)', [title, content], function(err) {
                db.close();
                if (err) reject(err);
                else resolve({ id: this.lastID, title });
            });
        });
    },
    log_activity: ({ agent_name, action, details }) => {
        return new Promise((resolve, reject) => {
            const db = getDb();
            db.run('INSERT INTO activity_log (agent_name, action, details) VALUES (?, ?, ?)', [agent_name, action, details], function(err) {
                db.close();
                if (err) reject(err);
                else resolve({ id: this.lastID });
            });
        });
    }
};

export default tools;

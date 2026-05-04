
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/productivity.db');
const db = new sqlite3.Database(dbPath);

const tasks = [
    ['Finish Hackathon Project', 'Complete the ADK integration and UI', '2026-05-05'],
    ['Review Looker Dashboard', 'Check data visualization accuracy', '2026-05-06'],
    ['Prepare Pitch Deck', 'Explain the multi-agent architecture', '2026-05-04']
];

const events = [
    ['Hackathon Submission', '2026-05-04T12:00', '2026-05-04T13:00', 'Online'],
    ['Team Synch', '2026-05-04T09:00', '2026-05-04T10:00', 'Zoom']
];

db.serialize(() => {
    tasks.forEach(t => {
        db.run('INSERT INTO tasks (title, description, due_date) VALUES (?, ?, ?)', t);
    });
    events.forEach(e => {
        db.run('INSERT INTO events (title, start_time, end_time, location) VALUES (?, ?, ?, ?)', e);
    });
    console.log('Mock data inserted.');
    db.close();
});


import fs from 'fs';
import path from 'path';
import tools from './tools.js';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function exportToCSV() {
    try {
        const tasks = await tools.get_tasks();
        const activity = await new Promise((resolve, reject) => {
            const db = new sqlite3.Database(path.join(__dirname, '../database/productivity.db'));
            db.all('SELECT * FROM activity_log', [], (err, rows) => {
                db.close();
                if (err) reject(err);
                else resolve(rows);
            });
        });

        // Export tasks
        const taskCsv = 'id,title,status,due_date,created_at\n' + 
            tasks.map(t => `${t.id},"${t.title}",${t.status},${t.due_date},${t.created_at}`).join('\n');
        fs.writeFileSync(path.join(__dirname, '../analytics/tasks.csv'), taskCsv);

        // Export activity
        const activityCsv = 'id,agent_name,action,details,timestamp\n' + 
            activity.map(a => `${a.id},${a.agent_name},${a.action},"${a.details.replace(/"/g, '""')}",${a.timestamp}`).join('\n');
        fs.writeFileSync(path.join(__dirname, '../analytics/activity.csv'), activityCsv);

        console.log('Data exported to CSV for Looker Studio.');
        return { success: true, files: ['tasks.csv', 'activity.csv'] };
    } catch (error) {
        console.error('Export failed:', error);
        return { success: false, error: error.message };
    }
}

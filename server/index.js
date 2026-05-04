
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { root_agent as orchestrator } from './assistant/agent.js';
import tools from './tools.js';
import { exportToCSV } from './analytics.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

// API Endpoint to interact with the assistant
app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    
    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        console.log(`User: ${message}`);
        const response = await orchestrator.run(message);
        console.log(`Assistant: ${response}`);
        res.json({ response });
    } catch (error) {
        console.error('Error in /api/chat:', error);
        res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
});

// API Endpoint to get current status (tasks, events, etc.)
app.get('/api/status', async (req, res) => {
    try {
        const tasks = await tools.get_tasks();
        const events = await tools.get_events();
        const notes = await tools.get_notes();
        res.json({ tasks, events, notes });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/export', async (req, res) => {
    try {
        const result = await exportToCSV();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => res.send('ADK Agent Server is running'));

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

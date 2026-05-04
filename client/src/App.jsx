
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  Send, 
  Calendar, 
  CheckCircle, 
  FileText, 
  Activity, 
  Bot, 
  User, 
  LayoutDashboard,
  Settings,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [messages, setMessages] = useState([
    { role: 'agent', content: 'Hello! I am your ADK Productivity Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState({ tasks: [], events: [], notes: [] });
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${API_BASE}/status`);
      setStatus(res.data);
    } catch (err) {
      console.error('Failed to fetch status:', err);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/chat`, { message: input });
      setMessages(prev => [...prev, { role: 'agent', content: res.data.response }]);
      fetchStatus();
    } catch (err) {
      setMessages(prev => [...prev, { role: 'agent', content: 'Sorry, I encountered an error. Please check the server.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      await axios.post(`${API_BASE}/export`);
      alert('Data exported to /analytics directory! You can now import these CSVs into Looker Studio.');
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div style={{ display: 'flex', flex: 1 }}>
        <div className="sidebar glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
            <div className="agent-status"></div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>ADK Agent</h2>
          </div>
          
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--primary)', cursor: 'pointer' }}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <Calendar size={20} />
              <span>Calendar</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <CheckCircle size={20} />
              <span>Tasks</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <FileText size={20} />
              <span>Notes</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <Activity size={20} />
              <span>Analytics</span>
            </div>
          </nav>

          <div style={{ marginTop: 'auto', padding: '20px 0' }}>
            <button 
              className="glow-button" 
              onClick={handleExport}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            >
              <Download size={18} />
              Looker Export
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h1>Productivity Assistant</h1>
            <div style={{ display: 'flex', gap: '20px' }}>
              <div className="glass-card" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle size={16} color="#10b981" />
                <span>{status.tasks.length} Tasks</span>
              </div>
              <div className="glass-card" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={16} color="#6366f1" />
                <span>{status.events.length} Events</span>
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px', marginBottom: '20px', overflow: 'hidden' }}>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '10px' }}>
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`message-bubble ${msg.role === 'user' ? 'message-user' : 'message-agent'}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '12px', opacity: 0.8 }}>
                      {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                      {msg.role === 'user' ? 'You' : 'ADK Agent'}
                    </div>
                    {msg.content}
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <div className="message-bubble message-agent" style={{ display: 'flex', gap: '5px' }}>
                  <div className="agent-status" style={{ width: '8px', height: '8px' }}></div>
                  <div className="agent-status" style={{ width: '8px', height: '8px', animationDelay: '0.2s' }}></div>
                  <div className="agent-status" style={{ width: '8px', height: '8px', animationDelay: '0.4s' }}></div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-container" style={{ margin: '10px 0 0 0' }}>
              <input 
                type="text" 
                className="chat-input" 
                placeholder="Ask me to schedule a meeting or create a task..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button 
                onClick={handleSend}
                style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}
              >
                <Send size={20} />
              </button>
            </div>
          </div>

          {/* Quick Dashboard */}
          <div className="dashboard-grid">
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle size={18} /> Recent Tasks
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {status.tasks.slice(0, 3).map(task => (
                  <div key={task.id} style={{ padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', fontSize: '14px' }}>
                    {task.title}
                  </div>
                ))}
                {status.tasks.length === 0 && <span style={{ color: 'var(--text-muted)' }}>No tasks yet.</span>}
              </div>
            </div>
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={18} /> Upcoming Events
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {status.events.slice(0, 3).map(event => (
                  <div key={event.id} style={{ padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', fontSize: '14px' }}>
                    {event.title} - {event.start_time}
                  </div>
                ))}
                {status.events.length === 0 && <span style={{ color: 'var(--text-muted)' }}>No events yet.</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

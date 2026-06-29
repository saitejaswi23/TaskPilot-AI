import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiCalendar, FiCheckSquare, FiHome, FiLogOut, FiMic, FiMicOff } from 'react-icons/fi';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { createTask, getAnalytics, getCoachAdvice, getReminders, getTasks, login, prioritizeTasks, register, updateTask } from './services/api';

const initialForm = {
  title: '',
  description: '',
  category: 'Work',
  priority: 'High',
  deadline: '',
  userId: 'demo-user',
};

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getMonthDays = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];
  for (let index = 0; index < firstDay.getDay(); index += 1) days.push(null);
  for (let day = 1; day <= lastDay.getDate(); day += 1) days.push(new Date(year, month, day));
  while (days.length % 7 !== 0) days.push(null);
  return days;
};

const getWeekDays = (date) => {
  const start = new Date(date);
  const day = start.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, index) => {
    const currentDay = new Date(start);
    currentDay.setDate(start.getDate() + index);
    return currentDay;
  });
};

function DashboardPage({ tasks, stats, form, setForm, handleSubmit, reminders, aiInsight, loading, askCoach, markComplete, isListening, startVoice, voiceText }) {
  return (
    <div className="container">
      <header className="card" style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="hero">Last-Minute Life Saver</div>
          <div className="muted">AI-powered planning, prioritization, and deadline rescue.</div>
        </div>
        <div className="row">
          <button type="button" className="secondary" onClick={startVoice}>
            {isListening ? <FiMicOff /> : <FiMic />} {isListening ? 'Listening' : 'Voice task'}
          </button>
          <button type="button" onClick={askCoach}>Ask Coach</button>
        </div>
      </header>

      <div className="grid grid-2" style={{ marginBottom: 20 }}>
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="muted small">{stat.label}</div>
            <div className="stat">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>Create a task</h2>
          <form onSubmit={handleSubmit} className="grid">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" required />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows="3" />
            <div className="row">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Work</option>
                <option>Personal</option>
                <option>Study</option>
                <option>Health</option>
              </select>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            <button type="submit">Save task</button>
          </form>
        </div>

        <div className="card">
          <h2>AI insight</h2>
          {loading ? <div className="muted">Loading...</div> : (
            <div className="grid">
              <div className="muted">{aiInsight?.result || 'Use the AI endpoints to receive prioritization guidance.'}</div>
              <div className="task-list">
                {reminders.map((reminder, index) => (
                  <div key={index} className="task-item">{reminder}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 20 }}>
        <div className="card">
          <h2>Latest tasks</h2>
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task.id} className="task-item">
                <div>
                  <strong>{task.title}</strong>
                  <div className="muted small">{task.category} • {task.priority}</div>
                </div>
                <button className="secondary" onClick={() => markComplete(task.id)}>Complete</button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Voice capture</h2>
          <div className="muted">{voiceText || 'Say a task such as “Plan the quarterly review” and it will be added automatically.'}</div>
        </div>
      </div>
    </div>
  );
}

function TasksPage({ tasks, markComplete, searchTerm, setSearchTerm, filter, setFilter }) {
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === 'All' || task.category === filter;
      return matchesSearch && matchesFilter;
    });
  }, [filter, searchTerm, tasks]);

  return (
    <div className="container">
      <div className="card">
        <h2>Task management</h2>
        <div className="row" style={{ marginBottom: 12 }}>
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search tasks" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Work</option>
            <option>Personal</option>
            <option>Study</option>
            <option>Health</option>
          </select>
        </div>
        <div className="task-list">
          {filteredTasks.map((task) => (
            <div key={task.id} className="task-item">
              <div>
                <strong>{task.title}</strong>
                <div className="muted small">{task.description || 'No description'}</div>
              </div>
              <button className="secondary" onClick={() => markComplete(task.id)}>Complete</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AnalyticsPage({ analytics, tasks }) {
  const summaryData = [
    { name: 'Completed', value: analytics?.completed_tasks || 0 },
    { name: 'Pending', value: analytics?.pending_tasks || 0 },
  ];

  const trendData = (analytics?.productivity_trend || [4, 6, 5, 8]).map((value, index) => ({ name: `W${index + 1}`, value }));

  const categoryData = Object.entries(tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  return (
    <div className="container">
      <div className="card">
        <h2>Analytics</h2>
        <div className="grid grid-2">
          <div className="card">
            <h3>Completion balance</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={summaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3>Category mix</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} fill="#2563eb">
                  <Cell fill="#8b5cf6" />
                  <Cell fill="#2563eb" />
                  <Cell fill="#38bdf8" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Productivity trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="value" fill="#38bdf8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function CalendarPage({ tasks, currentDate, setCurrentDate, view, setView, onDropTask, draggedTaskId, setDraggedTaskId }) {
  const dates = view === 'month' ? getMonthDays(currentDate) : getWeekDays(currentDate);

  return (
    <div className="container">
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <h2>Calendar planner</h2>
          <div className="row">
            <button type="button" className="secondary" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>Prev</button>
            <button type="button" className="secondary" onClick={() => setCurrentDate(new Date())}>Today</button>
            <button type="button" className="secondary" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>Next</button>
            <button type="button" onClick={() => setView(view === 'month' ? 'week' : 'month')}>{view === 'month' ? 'Week view' : 'Month view'}</button>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
          {dates.map((day, index) => {
            const key = day ? formatDateKey(day) : `empty-${index}`;
            const dayTasks = day ? tasks.filter((task) => task.deadline === key) : [];
            return (
              <div key={key} className="card" style={{ minHeight: 120 }} onDragOver={(event) => event.preventDefault()} onDrop={() => onDropTask(key)}>
                {day ? <div><strong>{day.getDate()}</strong><div className="task-list" style={{ marginTop: 8 }}>{dayTasks.map((task) => <div key={task.id} className="task-item" draggable onDragStart={() => setDraggedTaskId(task.id)}>{task.title}</div>)}</div></div> : <div className="muted"> </div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AuthPage({ onLogin, onRegister, mode, setMode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else {
        await onRegister(email, password);
        setSuccess('Account created. You can now log in with these details.');
        setMode('login');
        setPassword('');
      }
    } catch (errorMessage) {
      setError(errorMessage?.message || 'Authentication failed');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 480, margin: '40px auto' }}>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="muted">{mode === 'login' ? 'Sign in to continue your productivity flow.' : 'Join Last-Minute Life Saver to manage deadlines smarter.'}</p>
        <form onSubmit={submit} className="grid" style={{ marginTop: 16 }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required />
          {error ? <div className="muted">{error}</div> : null}
          {success ? <div className="muted" style={{ color: '#34d399' }}>{success}</div> : null}
          <button type="submit">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
        <div className="muted" style={{ marginTop: 12 }}>
          {mode === 'login' ? 'Need an account?' : 'Already have an account?'}{' '}
          <button type="button" className="secondary" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Register' : 'Log in'}</button>
        </div>
      </div>
    </div>
  );
}

function ProtectedApp({ user, onLogout, ...props }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="card" style={{ margin: 20, display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div className="row">
          <Link to="/" className="row"><FiHome /> Dashboard</Link>
          <Link to="/tasks" className="row"><FiCheckSquare /> Tasks</Link>
          <Link to="/calendar" className="row"><FiCalendar /> Calendar</Link>
          <Link to="/analytics" className="row"><FiBarChart2 /> Analytics</Link>
        </div>
        <div className="row">
          <span className="muted">{user?.email}</span>
          <button type="button" className="secondary" onClick={handleLogout}><FiLogOut /> Logout</button>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<DashboardPage {...props} />} />
        <Route path="/tasks" element={<TasksPage {...props} />} />
        <Route path="/calendar" element={<CalendarPage {...props} />} />
        <Route path="/analytics" element={<AnalyticsPage {...props} />} />
      </Routes>
    </div>
  );
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [analytics, setAnalytics] = useState(null);
  const [aiInsight, setAiInsight] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [authMode, setAuthMode] = useState('login');
  const recognitionRef = useRef(null);
  const location = useLocation();

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [taskRes, analyticsRes] = await Promise.all([getTasks(user.email || 'demo-user'), getAnalytics()]);
      setTasks(taskRes.data || []);
      setAnalytics(analyticsRes.data || {});
      const aiRes = await prioritizeTasks((taskRes.data || []).slice(0, 4));
      setAiInsight(aiRes.data);
      const reminderRes = await getReminders(taskRes.data || []);
      setReminders(reminderRes.data?.motivational_reminders || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [loadData, user]);

  useEffect(() => {
    if (location.pathname === '/register') {
      setAuthMode('register');
    } else if (location.pathname === '/login') {
      setAuthMode('login');
    }
  }, [location.pathname]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !user) return undefined;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = async (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join(' ');
      setVoiceText(transcript);
      setIsListening(false);
      if (transcript.trim()) {
        await createTask({
          title: transcript,
          description: 'Created by voice assistant',
          category: 'Personal',
          priority: 'Medium',
          deadline: '',
          status: 'pending',
          userId: user.email || 'demo-user',
        });
        loadData();
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => recognition.stop();
  }, [loadData, user]);

  const stats = useMemo(() => {
    const pending = tasks.filter((task) => task.status !== 'completed').length;
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const urgent = tasks.filter((task) => task.priority === 'High').length;
    return [
      { label: 'Completed', value: completed },
      { label: 'Pending', value: pending },
      { label: 'High Priority', value: urgent },
    ];
  }, [tasks]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await createTask({ ...form, status: 'pending', userId: user?.email || 'demo-user' });
      setForm(initialForm);
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const markComplete = async (taskId) => {
    const task = tasks.find((entry) => entry.id === taskId);
    if (!task) return;
    await updateTask(taskId, { ...task, status: 'completed' });
    loadData();
  };

  const askCoach = async () => {
    const res = await getCoachAdvice(tasks);
    setAiInsight(res.data);
  };

  const startVoice = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  };

  const handleDropTask = async (dateKey) => {
    if (!draggedTaskId) return;
    const task = tasks.find((entry) => entry.id === draggedTaskId);
    if (!task) return;
    await updateTask(draggedTaskId, { ...task, deadline: dateKey });
    setDraggedTaskId(null);
    loadData();
  };

  const handleLogin = async (email, password) => {
    const response = await login(email, password);
    const userData = {
      ...(response.data?.user || { email }),
      token: response.data?.token,
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleRegister = async (email, password) => {
    const response = await register(email, password);
    const userData = {
      ...(response.data?.user || { email }),
      token: response.data?.token,
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Routes>
      <Route path="/login" element={!user ? <AuthPage onLogin={handleLogin} onRegister={handleRegister} mode={authMode} setMode={setAuthMode} /> : <Navigate to="/" replace />} />
      <Route path="/register" element={!user ? <AuthPage onLogin={handleLogin} onRegister={handleRegister} mode={authMode} setMode={setAuthMode} /> : <Navigate to="/" replace />} />
      <Route path="/*" element={user ? <ProtectedApp user={user} onLogout={handleLogout} tasks={tasks} stats={stats} form={form} setForm={setForm} handleSubmit={handleSubmit} reminders={reminders} aiInsight={aiInsight} loading={loading} askCoach={askCoach} markComplete={markComplete} isListening={isListening} startVoice={startVoice} voiceText={voiceText} searchTerm={searchTerm} setSearchTerm={setSearchTerm} filter={filter} setFilter={setFilter} currentDate={currentDate} setCurrentDate={setCurrentDate} view={view} setView={setView} onDropTask={handleDropTask} draggedTaskId={draggedTaskId} setDraggedTaskId={setDraggedTaskId} /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;

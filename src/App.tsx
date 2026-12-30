import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Flame,
  Focus,
  LayoutDashboard,
  Menu,
  Mic,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react'

type Priority = 'Urgent' | 'High' | 'Medium' | 'Low'
type Category = 'Education' | 'Work' | 'Personal' | 'Finance' | 'Shopping' | 'Health' | 'Family' | 'Travel' | 'Other'

type Task = {
  id: string
  title: string
  category: Category
  priority: Priority
  due: string
  completed: boolean
}

type Theme = 'purple' | 'blue' | 'emerald' | 'rose' | 'gold'
type Appearance = 'dark' | 'light'

const today = new Date()
const iso = (offset: number) => {
  const date = new Date(today)
  date.setDate(today.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

const starterTasks: Task[] = [
  { id: '1', title: 'Review the presentation draft', category: 'Work', priority: 'High', due: iso(0), completed: false },
  { id: '2', title: 'Morning 20-minute workout', category: 'Health', priority: 'Medium', due: iso(0), completed: true },
  { id: '3', title: 'Submit assignment', category: 'Education', priority: 'Urgent', due: iso(1), completed: false },
  { id: '4', title: 'Call Mom', category: 'Family', priority: 'Medium', due: iso(2), completed: false },
  { id: '5', title: 'Buy groceries', category: 'Shopping', priority: 'Low', due: iso(3), completed: false },
]

const themeNames: Record<Theme, string> = {
  purple: 'Midnight Purple',
  blue: 'Midnight Blue',
  emerald: 'Emerald',
  rose: 'Rose Pink',
  gold: 'Midnight Gold',
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('srol-tasks')
    return saved ? JSON.parse(saved) : starterTasks
  })
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('srol-theme') as Theme) || 'purple')
  const [appearance, setAppearance] = useState<Appearance>(() => (localStorage.getItem('srol-appearance') as Appearance) || 'dark')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Today' | 'Upcoming' | 'Completed'>('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<Category>('Personal')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [due, setDue] = useState(iso(0))

  useEffect(() => localStorage.setItem('srol-tasks', JSON.stringify(tasks)), [tasks])
  useEffect(() => {
    localStorage.setItem('srol-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    localStorage.setItem('srol-appearance', appearance)
    document.documentElement.dataset.appearance = appearance
  }, [appearance])

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesQuery = task.title.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Today' && task.due === iso(0)) ||
        (filter === 'Upcoming' && task.due > iso(0)) ||
        (filter === 'Completed' && task.completed)
      return matchesQuery && matchesFilter
    })
  }, [tasks, query, filter])

  const completedCount = tasks.filter((task) => task.completed).length
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'

  const createTask = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    setTasks((current) => [
      { id: crypto.randomUUID(), title: title.trim(), category, priority, due, completed: false },
      ...current,
    ])
    setTitle('')
    setCategory('Personal')
    setPriority('Medium')
    setDue(iso(0))
    setModalOpen(false)
  }

  const toggleTask = (id: string) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  const deleteTask = (id: string) => setTasks((current) => current.filter((task) => task.id !== id))

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(today)

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-mark">S</div>
          <span>SROL</span>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          <button className="nav-item active"><LayoutDashboard size={19} />Dashboard</button>
          <button className="nav-item"><Check size={19} />Tasks</button>
          <button className="nav-item"><CalendarDays size={19} />Planner</button>
          <button className="nav-item"><Target size={19} />Goals</button>
          <button className="nav-item"><Flame size={19} />Habits</button>
          <button className="nav-item"><Focus size={19} />Focus</button>
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><CircleHelp size={19} />Help center</button>
          <button className="nav-item"><Settings size={19} />Settings</button>
          <div className="profile">
            <div className="avatar">AM</div>
            <div><strong>Alex Morgan</strong><span>Personal plan</span></div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      {menuOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <div className="greeting">
            <p>{formattedDate}</p>
            <h1>{greeting}, Alex <span>👋</span></h1>
          </div>
          <div className="top-actions">
            <label className="search-box">
              <Search size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" />
            </label>
            <button className="icon-button" aria-label="Toggle appearance" onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}>
              {appearance === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button className="add-button" onClick={() => setModalOpen(true)}><Plus size={19} /><span>New task</span></button>
          </div>
        </header>

        <section className="content-grid">
          <div className="primary-column">
            <section className="hero-card">
              <div>
                <span className="eyebrow">DAILY PROGRESS</span>
                <h2>{completedCount} of {tasks.length} tasks complete</h2>
                <p>You are building great momentum. Keep going!</p>
              </div>
              <div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` } as React.CSSProperties}>
                <div><strong>{progress}%</strong><span>complete</span></div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div><span className="eyebrow">MY TASKS</span><h2>Today’s focus</h2></div>
                <div className="filter-row">
                  {(['All', 'Today', 'Upcoming', 'Completed'] as const).map((item) => (
                    <button key={item} className={filter === item ? 'filter active' : 'filter'} onClick={() => setFilter(item)}>{item}</button>
                  ))}
                </div>
              </div>

              <div className="task-list">
                {filteredTasks.length === 0 ? (
                  <div className="empty-state"><Archive size={30} /><h3>No tasks found</h3><p>Try another filter or create a new task.</p></div>
                ) : filteredTasks.map((task) => (
                  <article className={task.completed ? 'task-row completed' : 'task-row'} key={task.id}>
                    <button className="task-check" aria-label={task.completed ? 'Reopen task' : 'Complete task'} onClick={() => toggleTask(task.id)}>
                      {task.completed && <Check size={14} />}
                    </button>
                    <div className="task-info">
                      <h3>{task.title}</h3>
                      <div className="task-meta"><span>{task.category}</span><i />{task.due === iso(0) ? 'Today' : task.due}</div>
                    </div>
                    <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <button className="delete-button" aria-label="Delete task" onClick={() => deleteTask(task.id)}><Trash2 size={16} /></button>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="insights-column">
            <section className="insight-card focus-card">
              <div className="card-heading"><span><TrendingUp size={17} /> Productivity</span><MoreHorizontal size={18} /></div>
              <div className="stat-row"><strong>82%</strong><span className="trend">+12%</span></div>
              <p>Weekly productivity</p>
              <div className="bar-chart" aria-label="Weekly productivity chart">
                {[42, 58, 48, 76, 62, 88, 72].map((height, index) => <div key={index}><i style={{ height: `${height}%` }} /><span>{['M','T','W','T','F','S','S'][index]}</span></div>)}
              </div>
            </section>

            <section className="insight-card">
              <div className="card-heading"><span><Flame size={17} /> Habit streak</span><button><ChevronDown size={16} /></button></div>
              <div className="habit-visual"><div className="flame-icon">🔥</div><div><strong>12 days</strong><span>Personal best: 18</span></div></div>
              <div className="habit-days">{['M','T','W','T','F','S','S'].map((day, index) => <span className={index < 5 ? 'done' : ''} key={index}>{index < 5 ? <Check size={12} /> : day}</span>)}</div>
            </section>

            <button className="voice-card" onClick={() => setModalOpen(true)}>
              <div className="mic-button"><Mic size={21} /></div>
              <div><strong>Talk to SROL</strong><span>Capture a task by voice</span></div>
              <ChevronDown size={17} />
            </button>

            <section className="theme-card">
              <div className="card-heading"><span>Appearance</span></div>
              <div className="theme-options">
                {(Object.keys(themeNames) as Theme[]).map((item) => (
                  <button
                    key={item}
                    className={theme === item ? 'theme-dot active' : 'theme-dot'}
                    style={{ '--dot': `var(--${item}-theme)` } as React.CSSProperties}
                    onClick={() => setTheme(item)}
                    title={themeNames[item]}
                    aria-label={themeNames[item]}
                  />
                ))}
              </div>
              <div className="appearance-switch">
                <button className={appearance === 'dark' ? 'active' : ''} onClick={() => setAppearance('dark')}><Moon size={14} />Dark</button>
                <button className={appearance === 'light' ? 'active' : ''} onClick={() => setAppearance('light')}><Sun size={14} />Light</button>
              </div>
            </section>
          </aside>
        </section>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="task-modal" onSubmit={createTask}>
            <div className="modal-heading"><div><span className="eyebrow">QUICK CREATE</span><h2>New task</h2></div><button type="button" onClick={() => setModalOpen(false)}><X size={20} /></button></div>
            <label>Task name<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What do you want to accomplish?" /></label>
            <div className="form-row">
              <label>Category<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{['Education','Work','Personal','Finance','Shopping','Health','Family','Travel','Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>{['Urgent','High','Medium','Low'].map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            <label>Due date<input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label>
            <button className="save-task" type="submit"><Plus size={18} />Create task</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default App

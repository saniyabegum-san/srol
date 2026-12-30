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
  LoaderCircle,
  LogOut,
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
import type { Session } from '@supabase/supabase-js'
import { AuthScreen } from './AuthScreen'
import { supabase, supabaseConfigurationError } from './lib/supabase'
import type { Appearance, Category, Priority, Task, Theme } from './types'

const today = new Date()
const iso = (offset: number) => {
  const date = new Date(today)
  date.setDate(today.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

const themeNames: Record<Theme, string> = {
  purple: 'Midnight Purple',
  blue: 'Midnight Blue',
  emerald: 'Emerald',
  rose: 'Rose Pink',
  gold: 'Midnight Gold',
}

const EMPTY_TASKS: Task[] = []

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(supabase === null)
  const [authError, setAuthError] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [tasksUserId, setTasksUserId] = useState<string | null>(null)
  const [taskLoadError, setTaskLoadError] = useState('')
  const [taskMutationError, setTaskMutationError] = useState('')
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null)
  const [reloadTasks, setReloadTasks] = useState(0)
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
  const userId = session?.user.id

  useEffect(() => {
    if (!supabase) return

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setAuthReady(true)
      setAuthError('')
    })

    void Promise.resolve(supabase.auth.getSession()).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setAuthError(error.message)
        setSession(null)
      } else {
        setSession(data.session)
      }
      setAuthReady(true)
    }).catch((error: unknown) => {
      if (!active) return
      setAuthError(error instanceof Error ? error.message : 'Your account session could not be loaded.')
      setSession(null)
      setAuthReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return

    let active = true

    void Promise.resolve(
      supabase
        .from('tasks')
        .select('id,title,category,priority,due,completed')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setTasks([])
        setTasksUserId(userId)
        setTaskLoadError(error.message)
      } else {
        setTasks(data ?? [])
        setTasksUserId(userId)
        setTaskLoadError('')
      }
    }).catch((error: unknown) => {
      if (!active) return
      setTasks([])
      setTasksUserId(userId)
      setTaskLoadError(error instanceof Error ? error.message : 'Your tasks could not be loaded.')
    })

    return () => {
      active = false
    }
  }, [userId, reloadTasks])

  useEffect(() => {
    localStorage.setItem('srol-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    localStorage.setItem('srol-appearance', appearance)
    document.documentElement.dataset.appearance = appearance
  }, [appearance])

  const currentUserTasks = tasksUserId === userId ? tasks : EMPTY_TASKS
  const currentUserTaskLoadError = tasksUserId === userId ? taskLoadError : ''
  const isTasksLoading = tasksUserId !== userId

  const filteredTasks = useMemo(() => {
    return currentUserTasks.filter((task) => {
      const matchesQuery = task.title.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Today' && task.due === iso(0)) ||
        (filter === 'Upcoming' && task.due > iso(0)) ||
        (filter === 'Completed' && task.completed)
      return matchesQuery && matchesFilter
    })
  }, [currentUserTasks, query, filter])

  const completedCount = currentUserTasks.filter((task) => task.completed).length
  const progress = currentUserTasks.length ? Math.round((completedCount / currentUserTasks.length) * 100) : 0
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const metadataName = session?.user.user_metadata.display_name
  const displayName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : session?.user.email?.split('@')[0] ?? 'there'
  const greetingName = displayName.split(/\s+/)[0] || 'there'
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()

  const createTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) {
      setTaskMutationError('Enter a task name.')
      return
    }
    if (!supabase || !session || pendingTaskId) return

    setPendingTaskId('creating')
    setTaskMutationError('')
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: session.user.id,
          title: title.trim(),
          category,
          priority,
          due,
          completed: false,
        })
        .select('id,title,category,priority,due,completed')
        .single()

      if (error) {
        setTaskMutationError(error.message)
        return
      }

      setTasks((current) => [data, ...current])
      setTaskLoadError('')
      setTitle('')
      setCategory('Personal')
      setPriority('Medium')
      setDue(iso(0))
      setModalOpen(false)
    } catch (error) {
      setTaskMutationError(error instanceof Error ? error.message : 'The task could not be saved.')
    } finally {
      setPendingTaskId(null)
    }
  }

  const toggleTask = async (id: string) => {
    if (!supabase || !session || pendingTaskId) return
    const task = tasks.find((item) => item.id === id)
    if (!task) return

    setPendingTaskId(id)
    setTaskMutationError('')
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completed: !task.completed })
        .eq('id', id)
        .eq('user_id', session.user.id)

      if (error) {
        setTaskMutationError(error.message)
        return
      }
      setTasks((current) => current.map((item) => item.id === id ? { ...item, completed: !item.completed } : item))
    } catch (error) {
      setTaskMutationError(error instanceof Error ? error.message : 'The task could not be updated.')
    } finally {
      setPendingTaskId(null)
    }
  }

  const deleteTask = async (id: string) => {
    if (!supabase || !session || pendingTaskId) return

    setPendingTaskId(id)
    setTaskMutationError('')
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', session.user.id)

      if (error) {
        setTaskMutationError(error.message)
        return
      }
      setTasks((current) => current.filter((task) => task.id !== id))
    } catch (error) {
      setTaskMutationError(error instanceof Error ? error.message : 'The task could not be deleted.')
    } finally {
      setPendingTaskId(null)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    setAuthError('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) setAuthError(error.message)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'You could not be signed out.')
    }
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(today)

  if (!authReady) {
    return <main className="auth-page"><p className="auth-loading">Checking your account…</p></main>
  }

  if (!supabase || !session) {
    return <AuthScreen client={supabase} configurationError={supabaseConfigurationError} initialError={authError} />
  }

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
            <div className="avatar" aria-hidden="true">{initials || '?'}</div>
            <div className="profile-identity"><strong>{displayName}</strong><span>{session.user.email}</span></div>
            <button className="sign-out-button" aria-label="Sign out" disabled={pendingTaskId !== null} onClick={signOut} title="Sign out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <div className="greeting">
            <p>{formattedDate}</p>
            <h1>{greeting}, {greetingName} <span>👋</span></h1>
          </div>
          <div className="top-actions">
            <label className="search-box">
              <Search size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" />
            </label>
            <button className="icon-button" aria-label="Toggle appearance" onClick={() => setAppearance(appearance === 'dark' ? 'light' : 'dark')}>
              {appearance === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button className="add-button" disabled={isTasksLoading || pendingTaskId !== null} onClick={() => setModalOpen(true)}><Plus size={19} /><span>New task</span></button>
          </div>
        </header>

        {authError && <div className="app-alert" role="alert">{authError}</div>}

        <section className="content-grid">
          <div className="primary-column">
            <section className="hero-card">
              <div>
                <span className="eyebrow">DAILY PROGRESS</span>
                <h2>{completedCount} of {currentUserTasks.length} tasks complete</h2>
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
                {taskMutationError && !modalOpen && <div className="auth-message error" role="alert">{taskMutationError}</div>}
                {isTasksLoading ? (
                  <div className="empty-state"><p>Loading your tasks…</p></div>
                ) : currentUserTaskLoadError ? (
                  <div className="empty-state"><h3>Couldn’t load your tasks</h3><p>{currentUserTaskLoadError}</p><button className="retry-button" onClick={() => { setTaskLoadError(''); setTasksUserId(null); setReloadTasks((value) => value + 1) }}>Try again</button></div>
                ) : filteredTasks.length === 0 ? (
                  <div className="empty-state"><Archive size={30} /><h3>{currentUserTasks.length === 0 ? 'No tasks yet' : 'No tasks found'}</h3><p>{currentUserTasks.length === 0 ? 'Create a task to get started.' : 'Try another filter or create a new task.'}</p></div>
                ) : filteredTasks.map((task) => (
                  <article className={task.completed ? 'task-row completed' : 'task-row'} key={task.id}>
                    <button className="task-check" aria-label={task.completed ? 'Reopen task' : 'Complete task'} disabled={pendingTaskId !== null} onClick={() => toggleTask(task.id)}>
                      {task.completed && <Check size={14} />}
                    </button>
                    <div className="task-info">
                      <h3>{task.title}</h3>
                      <div className="task-meta"><span>{task.category}</span><i />{task.due === iso(0) ? 'Today' : task.due}</div>
                    </div>
                    <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <button className="delete-button" aria-label="Delete task" disabled={pendingTaskId !== null} onClick={() => deleteTask(task.id)}><Trash2 size={16} /></button>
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
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)} role="presentation">
          <form className="task-modal" onSubmit={createTask}>
            <div className="modal-heading"><div><span className="eyebrow">QUICK CREATE</span><h2>New task</h2></div><button type="button" onClick={() => setModalOpen(false)}><X size={20} /></button></div>
            {taskMutationError && <div className="auth-message error" role="alert">{taskMutationError}</div>}
            <label>Task name<input autoFocus maxLength={200} required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What do you want to accomplish?" /></label>
            <div className="form-row">
              <label>Category<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{['Education','Work','Personal','Finance','Shopping','Health','Family','Travel','Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>{['Urgent','High','Medium','Low'].map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            <label>Due date<input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label>
            <button className="save-task" disabled={pendingTaskId !== null} type="submit">{pendingTaskId === 'creating' ? <LoaderCircle className="auth-spinner" size={18} /> : <Plus size={18} />}{pendingTaskId === 'creating' ? 'Saving…' : 'Create task'}</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default App

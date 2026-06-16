import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Award,
  BarChart3,
  Briefcase,
  Check,
  ChevronRight,
  ClipboardCheck,
  Database,
  Flame,
  Layers,
  LogIn,
  Loader2,
  Medal,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import './App.css'

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4100/api'

const fallback = {
  user: { name: 'Contributor', points: 0, streak: 0, level: 1, reputation: 0 },
  summary: { openTasks: 0, totalRecords: 0, totalRevenue: 0, avgQuality: 0, activeContributors: 0, validationRate: 0 },
  tasks: [],
  datasets: [],
  leaderboard: [],
  submissions: [],
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'tasks', label: 'Task Queue', icon: Layers },
  { id: 'datasets', label: 'Datasets', icon: Database },
  { id: 'rewards', label: 'Rewards', icon: Wallet },
  { id: 'quality', label: 'Quality', icon: ShieldCheck },
]

const opportunities = [
  { title: 'LLM Response Ranking', skill: 'Writing and reasoning', pay: '42-60 pts/task', status: 'Open' },
  { title: 'Domain Safety Review', skill: 'Policy and fact checking', pay: '55-80 pts/task', status: 'Qualify' },
  { title: 'Finance Intent Labels', skill: 'Classification', pay: '34-45 pts/task', status: 'Open' },
]

const initialTaskForm = {
  type: 'AI Response Ranking',
  domain: '',
  reward: 40,
  prompt: '',
  responseA: '',
  responseB: '',
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value)
}

function Stat({ icon: Icon, label, value, detail }) {
  return (
    <section className="stat">
      <div className="stat-icon">
        <Icon size={18} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </section>
  )
}

function App() {
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: 'demo@outlyrdata.com', password: 'password123' })
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('outlyrdata_user')
    return stored ? JSON.parse(stored) : null
  })
  const [dashboard, setDashboard] = useState(fallback)
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [activeView, setActiveView] = useState('dashboard')
  const [choice, setChoice] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [taskForm, setTaskForm] = useState(initialTaskForm)
  const [creatingTask, setCreatingTask] = useState(false)
  const [toast, setToast] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  const selectedTask = useMemo(
    () => dashboard.tasks.find((task) => task.id === selectedTaskId) || dashboard.tasks[0],
    [dashboard.tasks, selectedTaskId],
  )

  const viewTitle = {
    dashboard: 'Turn human judgment into AI-ready datasets.',
    tasks: 'Review live AI tasks and earn for accurate judgments.',
    datasets: 'Package validated feedback into customer-ready data.',
    rewards: 'Track earnings, streaks, and contributor progress.',
    quality: 'Validate consensus before training data is shipped.',
  }[activeView]

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(`${apiBase}/dashboard`)
        const data = await response.json()
        setDashboard((current) => ({ ...current, ...data, user: currentUser || data.user }))
        setSelectedTaskId(data.tasks[0]?.id || '')
      } catch {
        setToast('Backend is starting. Run npm.cmd run dev if data does not load.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [currentUser])

  async function handleAuth(event) {
    event.preventDefault()
    setSaving(true)
    setAuthMessage('')

    try {
      const endpoint = authMode === 'login' ? 'login' : 'signup'
      const payload = authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm
      const response = await fetch(`${apiBase}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Authentication failed')
      }

      localStorage.setItem('outlyrdata_user', JSON.stringify(result.user))
      setCurrentUser(result.user)
      setDashboard((current) => ({ ...current, user: result.user }))
      setToast(`${authMode === 'login' ? 'Welcome back' : 'Account created'}, ${result.user.name}.`)
    } catch (error) {
      setAuthMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  function signOut() {
    localStorage.removeItem('outlyrdata_user')
    setCurrentUser(null)
    setAuthMode('login')
    setToast('')
  }

  function switchView(view) {
    setActiveView(view)
    setToast(`${navItems.find((item) => item.id === view)?.label} opened.`)
  }

  if (!currentUser) {
    return (
      <main className="auth-shell">
        <section className="auth-hero">
          <div className="brand auth-brand">
            <div className="brand-mark">
              <Sparkles size={20} />
            </div>
            <div>
              <strong>OutlyrData</strong>
              <span>Human feedback OS</span>
            </div>
          </div>
          <div>
            <span className="eyebrow">AI training work platform</span>
            <h1>Earn rewards by turning human judgment into trusted model data.</h1>
            <p>Review AI answers, improve outputs, build reputation, and feed validated datasets into customer pipelines.</p>
          </div>
          <div className="auth-metrics">
            <Stat icon={Users} label="Contributors" value="2,840" detail="active this week" />
            <Stat icon={Database} label="Training records" value="39,480" detail="validated samples" />
          </div>
        </section>

        <section className="auth-card">
          <div className="auth-tabs">
            <button className={authMode === 'login' ? 'selected' : ''} onClick={() => setAuthMode('login')}>
              <LogIn size={17} />Login
            </button>
            <button className={authMode === 'signup' ? 'selected' : ''} onClick={() => setAuthMode('signup')}>
              <UserPlus size={17} />Sign up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleAuth}>
            <div>
              <span className="eyebrow">{authMode === 'login' ? 'Welcome back' : 'Create account'}</span>
              <h2>{authMode === 'login' ? 'Login to your workspace' : 'Start contributing today'}</h2>
            </div>

            {authMode === 'signup' && (
              <label>
                Full name
                <input
                  required
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Your name"
                />
              </label>
            )}

            <label>
              Email
              <input
                required
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="you@example.com"
              />
            </label>

            <label>
              Password
              <input
                required
                minLength="6"
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="Minimum 6 characters"
              />
            </label>

            {authMessage && <p className="auth-error">{authMessage}</p>}

            <button className="submit-button" type="submit" disabled={saving}>
              {saving ? <Loader2 className="spin" size={18} /> : authMode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
              {authMode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>
        </section>
      </main>
    )
  }

  async function submitTask() {
    if (!selectedTask || !choice) return

    setSaving(true)
    try {
      const response = await fetch(`${apiBase}/tasks/${selectedTask.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice, note }),
      })
      const result = await response.json()

      setDashboard((current) => ({
        ...current,
        user: result.user,
        summary: result.summary,
        tasks: current.tasks.map((task) => (task.id === result.task.id ? result.task : task)),
        submissions: [result.submission, ...current.submissions].slice(0, 8),
      }))
      setChoice('')
      setNote('')
      setToast(`Submission saved. +${result.submission.points} points added.`)
    } catch {
      setToast('Could not submit task. Check the backend terminal.')
    } finally {
      setSaving(false)
    }
  }

  async function createTask(event) {
    event.preventDefault()
    setCreatingTask(true)

    try {
      const response = await fetch(`${apiBase}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskForm),
      })
      const task = await response.json()

      if (!response.ok) {
        throw new Error(task.error || 'Task could not be created')
      }

      setDashboard((current) => ({
        ...current,
        tasks: [task, ...current.tasks],
        summary: { ...current.summary, openTasks: current.summary.openTasks + 1 },
      }))
      setSelectedTaskId(task.id)
      setActiveView('tasks')
      setShowTaskModal(false)
      setTaskForm(initialTaskForm)
      setToast('New task batch created and added to the queue.')
    } catch (error) {
      setToast(error.message)
    } finally {
      setCreatingTask(false)
    }
  }

  async function openApiAccess() {
    const endpoint = `${apiBase}/dashboard`
    try {
      await navigator.clipboard.writeText(endpoint)
      setToast('Dataset API endpoint copied to clipboard.')
    } catch {
      setToast(`API endpoint: ${endpoint}`)
    }
  }

  function renderTaskWorkspace() {
    return (
      <div className="task-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Contributor workspace</span>
            <h2>Live feedback task</h2>
          </div>
          <span className="reward-pill"><Award size={15} />+{selectedTask?.reward || 0} pts</span>
        </div>

        {loading ? (
          <div className="loading-state"><Loader2 className="spin" />Loading dashboard data</div>
        ) : selectedTask ? (
          <>
            <div className="task-tabs">
              {dashboard.tasks.map((task) => (
                <button
                  className={task.id === selectedTask.id ? 'selected' : ''}
                  key={task.id}
                  onClick={() => {
                    setSelectedTaskId(task.id)
                    setChoice('')
                    setToast(`${task.domain} task loaded.`)
                  }}
                >
                  {task.domain}
                </button>
              ))}
            </div>

            <article className="prompt-box">
              <span>{selectedTask.type}</span>
              <p>{selectedTask.prompt}</p>
            </article>

            <div className="answer-grid">
              {['A', 'B'].map((option) => (
                <button
                  key={option}
                  className={`answer-card ${choice === option ? 'chosen' : ''}`}
                  onClick={() => setChoice(option)}
                >
                  <strong>Response {option}</strong>
                  <p>{option === 'A' ? selectedTask.responseA : selectedTask.responseB}</p>
                </button>
              ))}
            </div>

            <label className="note-field">
              Reviewer note
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Optional: explain the quality issue, safety concern, or preferred correction."
              />
            </label>

            <div className="task-footer">
              <div>
                <strong>{selectedTask.consensus}% consensus</strong>
                <span>{selectedTask.completions} reviewers completed this task</span>
              </div>
              <button className="submit-button" disabled={!choice || saving} onClick={submitTask}>
                {saving ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
                Submit judgment
              </button>
            </div>
          </>
        ) : (
          <div className="loading-state">No tasks available</div>
        )}
      </div>
    )
  }

  function renderRewardsRail() {
    return (
      <aside className="right-rail">
        <section className="wallet-panel">
          <div className="panel-heading compact">
            <h2>Rewards</h2>
            <Flame size={20} />
          </div>
          <strong>{formatNumber(dashboard.user.points)} pts</strong>
          <div className="progress-line"><span style={{ width: `${dashboard.user.reputation}%` }} /></div>
          <p>{dashboard.user.streak} day streak - {dashboard.user.reputation}% reputation</p>
        </section>

        <section className="leaderboard-panel">
          <div className="panel-heading compact">
            <h2>Leaderboard</h2>
            <Trophy size={20} />
          </div>
          {dashboard.leaderboard.map((person, index) => (
            <button className="leader-row" key={person.name} onClick={() => setToast(`${person.name} has ${person.accuracy}% accuracy.`)}>
              <Medal size={17} />
              <span>{index + 1}</span>
              <strong>{person.name}</strong>
              <em>{formatNumber(person.points)}</em>
            </button>
          ))}
        </section>
      </aside>
    )
  }

  function renderDatasetSection() {
    return (
      <section className="dataset-section">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Monetization pipeline</span>
            <h2>Datasets ready for customers</h2>
          </div>
          <button className="secondary-action" onClick={openApiAccess}>API access <ChevronRight size={16} /></button>
        </div>
        <div className="dataset-grid">
          {dashboard.datasets.map((dataset) => (
            <button className="dataset-card" key={dataset.id} onClick={() => setToast(`${dataset.name}: ${formatNumber(dataset.records)} records ready for export.`)}>
              <span>{dataset.status}</span>
              <h3>{dataset.name}</h3>
              <p>{formatNumber(dataset.records)} records</p>
              <div>
                <strong>{dataset.quality}% quality</strong>
                <em>${formatNumber(dataset.revenue)}</em>
              </div>
            </button>
          ))}
        </div>
      </section>
    )
  }

  function renderOpportunitiesSection() {
    return (
      <section className="dataset-section">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Project opportunities</span>
            <h2>Matched work for contributors</h2>
          </div>
          <button className="secondary-action" onClick={() => setToast('Qualification checklist opened in Quality.')}>
            Qualification <ChevronRight size={16} />
          </button>
        </div>
        <div className="opportunity-grid">
          {opportunities.map((item) => (
            <button className="opportunity-card" key={item.title} onClick={() => setToast(`${item.title} selected. Task matching is ready.`)}>
              <Briefcase size={19} />
              <strong>{item.title}</strong>
              <span>{item.skill}</span>
              <em>{item.pay}</em>
              <small>{item.status}</small>
            </button>
          ))}
        </div>
      </section>
    )
  }

  function renderRewardsView() {
    return (
      <section className="content-grid">
        <div className="view-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Recent earnings</span>
              <h2>Submitted judgments</h2>
            </div>
          </div>
          {dashboard.submissions.map((submission) => (
            <div className="submission-row" key={submission.id}>
              <ClipboardCheck size={18} />
              <strong>{submission.taskType || submission.taskId}</strong>
              <span>Choice {submission.choice}</span>
              <em>+{submission.points} pts</em>
            </div>
          ))}
        </div>
        {renderRewardsRail()}
      </section>
    )
  }

  function renderQualityView() {
    const checks = [
      { label: 'Multi-reviewer consensus', value: `${dashboard.summary.validationRate}%`, detail: 'compares repeated judgments' },
      { label: 'Contributor reputation', value: `${dashboard.user.reputation}%`, detail: 'weights trusted reviewers higher' },
      { label: 'Dataset acceptance', value: `${dashboard.summary.avgQuality}%`, detail: 'minimum quality before export' },
    ]

    return (
      <section className="quality-grid">
        {checks.map((check) => (
          <article className="quality-card" key={check.label}>
            <ShieldCheck size={24} />
            <span>{check.label}</span>
            <strong>{check.value}</strong>
            <p>{check.detail}</p>
          </article>
        ))}
      </section>
    )
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={20} />
          </div>
          <div>
            <strong>OutlyrData</strong>
            <span>Human feedback OS</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button className={activeView === id ? 'active' : ''} key={id} onClick={() => switchView(id)}>
              <Icon size={18} />{label}
            </button>
          ))}
        </nav>

        <button className="profile-panel" onClick={() => switchView('rewards')}>
          <div className="avatar">{dashboard.user.name?.slice(0, 1) || 'U'}</div>
          <div>
            <strong>{dashboard.user.name}</strong>
            <span>Level {dashboard.user.level} contributor</span>
          </div>
        </button>
        <button className="signout-button" onClick={signOut}>Sign out</button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Training data platform</span>
            <h1>{viewTitle}</h1>
          </div>
          <button className="primary-action" onClick={() => setShowTaskModal(true)}>
            <Plus size={18} />
            New task batch
          </button>
        </header>

        {toast && (
          <button className="toast" onClick={() => setToast('')}>
            <Check size={16} />
            {toast}
          </button>
        )}

        {(activeView === 'dashboard' || activeView === 'quality') && (
          <section className="stats-grid">
            <Stat icon={Users} label="Contributors" value={formatNumber(dashboard.summary.activeContributors)} detail="active this week" />
            <Stat icon={Database} label="Validated records" value={formatNumber(dashboard.summary.totalRecords)} detail={`${dashboard.summary.avgQuality}% avg quality`} />
            <Stat icon={Wallet} label="Dataset revenue" value={`$${formatNumber(dashboard.summary.totalRevenue)}`} detail="demo pipeline value" />
            <Stat icon={Activity} label="Validation rate" value={`${dashboard.summary.validationRate}%`} detail={`${dashboard.summary.openTasks} open tasks`} />
          </section>
        )}

        {activeView === 'dashboard' && (
          <>
            <section className="content-grid">
              {renderTaskWorkspace()}
              {renderRewardsRail()}
            </section>
            {renderOpportunitiesSection()}
            {renderDatasetSection()}
          </>
        )}

        {activeView === 'tasks' && (
          <>
            {renderTaskWorkspace()}
            {renderOpportunitiesSection()}
          </>
        )}

        {activeView === 'datasets' && renderDatasetSection()}
        {activeView === 'rewards' && renderRewardsView()}
        {activeView === 'quality' && renderQualityView()}
      </section>

      {showTaskModal && (
        <div className="modal-backdrop" role="presentation">
          <form className="task-modal" onSubmit={createTask}>
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Create work</span>
                <h2>New task batch</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setShowTaskModal(false)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <label>
              Task type
              <select value={taskForm.type} onChange={(event) => setTaskForm({ ...taskForm, type: event.target.value })}>
                <option>AI Response Ranking</option>
                <option>Output Correction</option>
                <option>Content Labeling</option>
                <option>Safety Review</option>
              </select>
            </label>

            <div className="form-grid">
              <label>
                Domain
                <input required value={taskForm.domain} onChange={(event) => setTaskForm({ ...taskForm, domain: event.target.value })} placeholder="Legal, finance, coding..." />
              </label>
              <label>
                Reward
                <input required min="1" type="number" value={taskForm.reward} onChange={(event) => setTaskForm({ ...taskForm, reward: event.target.value })} />
              </label>
            </div>

            <label>
              Prompt
              <textarea required value={taskForm.prompt} onChange={(event) => setTaskForm({ ...taskForm, prompt: event.target.value })} placeholder="What should reviewers judge?" />
            </label>

            <label>
              Response A
              <textarea required value={taskForm.responseA} onChange={(event) => setTaskForm({ ...taskForm, responseA: event.target.value })} />
            </label>

            <label>
              Response B
              <textarea required value={taskForm.responseB} onChange={(event) => setTaskForm({ ...taskForm, responseB: event.target.value })} />
            </label>

            <button className="submit-button" type="submit" disabled={creatingTask}>
              {creatingTask ? <Loader2 className="spin" size={18} /> : <Plus size={18} />}
              Create task
            </button>
          </form>
        </div>
      )}
    </main>
  )
}

export default App

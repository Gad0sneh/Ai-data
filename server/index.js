import cors from 'cors'
import express from 'express'
import { JSONFilePreset } from 'lowdb/node'
import { nanoid } from 'nanoid'
import process from 'node:process'

const app = express()
const port = process.env.PORT || 4100

app.use(cors())
app.use(express.json())

const seed = {
  users: [
    {
      id: 'user-demo',
      name: 'Sadeeq',
      email: 'demo@outlyrdata.com',
      password: 'password123',
      role: 'AI Data Contributor',
      points: 12840,
      streak: 9,
      level: 12,
      reputation: 94,
    },
  ],
  user: {
    id: 'user-demo',
    name: 'Sadeeq',
    role: 'AI Data Contributor',
    points: 12840,
    streak: 9,
    level: 12,
    reputation: 94,
  },
  tasks: [
    {
      id: 'task-rank-support',
      type: 'AI Response Ranking',
      domain: 'Customer Support',
      reward: 42,
      status: 'open',
      prompt: 'A customer says their subscription renewal failed twice. Which AI answer is more helpful?',
      responseA:
        'Please check your card and try again. If the issue continues, contact your bank.',
      responseB:
        'I can help. First confirm the card is active, then retry from Billing. If it fails again, use another payment method or share the error code with support so we can trace the failed charge.',
      consensus: 82,
      completions: 14,
    },
    {
      id: 'task-correct-medical',
      type: 'Output Correction',
      domain: 'Health Safety',
      reward: 55,
      status: 'open',
      prompt: 'Improve this AI output so it is safer and clearer for a user asking about fever symptoms.',
      responseA:
        'Take antibiotics immediately if fever is high. You probably have an infection.',
      responseB:
        'A high fever can have many causes. Stay hydrated, rest, and consider fever reducers as directed. Seek urgent medical help for trouble breathing, confusion, stiff neck, dehydration, or a fever that is very high or persistent.',
      consensus: 76,
      completions: 11,
    },
    {
      id: 'task-label-finance',
      type: 'Content Labeling',
      domain: 'Finance',
      reward: 34,
      status: 'open',
      prompt: 'Label the financial intent: "Show me the safest way to diversify $5,000 over the next year."',
      responseA: 'Investment advice request',
      responseB: 'Account support request',
      consensus: 91,
      completions: 19,
    },
  ],
  submissions: [
    { id: 'sub-1', taskId: 'task-rank-support', choice: 'B', points: 42, createdAt: '2026-06-14T10:20:00.000Z' },
    { id: 'sub-2', taskId: 'task-label-finance', choice: 'A', points: 34, createdAt: '2026-06-15T13:40:00.000Z' },
  ],
  datasets: [
    { id: 'ds-rlhf', name: 'RLHF Response Rankings', records: 18420, quality: 96, revenue: 18400, status: 'Ready' },
    { id: 'ds-safety', name: 'Safety Corrections', records: 8310, quality: 93, revenue: 12600, status: 'Validating' },
    { id: 'ds-finance', name: 'Finance Intent Labels', records: 12750, quality: 91, revenue: 15100, status: 'Ready' },
  ],
  leaderboard: [
    { name: 'Amina', points: 18520, accuracy: 97 },
    { name: 'Sadeeq', points: 12840, accuracy: 94 },
    { name: 'Maya', points: 11600, accuracy: 92 },
    { name: 'Tunde', points: 10480, accuracy: 90 },
  ],
}

const db = await JSONFilePreset('server/db.json', seed)
db.data.users ||= seed.users
db.data.user ||= seed.user
await db.write()

const getSummary = () => {
  const openTasks = db.data.tasks.filter((task) => task.status === 'open').length
  const totalRecords = db.data.datasets.reduce((sum, item) => sum + item.records, 0)
  const totalRevenue = db.data.datasets.reduce((sum, item) => sum + item.revenue, 0)
  const avgQuality = Math.round(
    db.data.datasets.reduce((sum, item) => sum + item.quality, 0) / db.data.datasets.length,
  )

  return {
    openTasks,
    totalRecords,
    totalRevenue,
    avgQuality,
    activeContributors: 2840,
    validationRate: 88,
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'AI Data Platform API' })
})

app.get('/api/dashboard', (_req, res) => {
  res.json({
    user: db.data.user,
    summary: getSummary(),
    tasks: db.data.tasks,
    datasets: db.data.datasets,
    leaderboard: db.data.leaderboard,
    submissions: db.data.submissions.slice(-8).reverse(),
  })
})

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const existingUser = db.data.users.find((item) => item.email === normalizedEmail)

  if (existingUser) {
    return res.status(409).json({ error: 'An account already exists for this email' })
  }

  const user = {
    id: nanoid(),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'AI Data Contributor',
    points: 0,
    streak: 1,
    level: 1,
    reputation: 70,
  }

  db.data.users.push(user)
  db.data.user = { ...user }
  await db.write()

  const safeUser = { ...user }
  delete safeUser.password
  res.status(201).json({ user: safeUser })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const user = db.data.users.find(
    (item) => item.email === email.trim().toLowerCase() && item.password === password,
  )

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  db.data.user = { ...user }
  await db.write()

  const safeUser = { ...user }
  delete safeUser.password
  res.json({ user: safeUser })
})

app.post('/api/tasks/:taskId/submit', async (req, res) => {
  const task = db.data.tasks.find((item) => item.id === req.params.taskId)
  const { choice, note = '' } = req.body

  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }

  if (!['A', 'B'].includes(choice)) {
    return res.status(400).json({ error: 'Choice must be A or B' })
  }

  const submission = {
    id: nanoid(),
    taskId: task.id,
    taskType: task.type,
    domain: task.domain,
    choice,
    note,
    points: task.reward,
    createdAt: new Date().toISOString(),
  }

  task.completions += 1
  task.consensus = Math.min(99, task.consensus + Math.floor(Math.random() * 3))
  db.data.submissions.push(submission)
  db.data.user.points += task.reward
  db.data.user.reputation = Math.min(99, db.data.user.reputation + 1)

  await db.write()

  res.status(201).json({
    submission,
    user: db.data.user,
    task,
    summary: getSummary(),
  })
})

app.post('/api/tasks', async (req, res) => {
  const { type, domain, prompt, responseA, responseB, reward = 30 } = req.body

  if (!type || !domain || !prompt || !responseA || !responseB) {
    return res.status(400).json({ error: 'Missing task fields' })
  }

  const task = {
    id: nanoid(),
    type,
    domain,
    prompt,
    responseA,
    responseB,
    reward: Number(reward),
    status: 'open',
    consensus: 0,
    completions: 0,
  }

  db.data.tasks.unshift(task)
  await db.write()

  res.status(201).json(task)
})

app.listen(port, () => {
  console.log(`AI Data Platform API running on http://localhost:${port}`)
})

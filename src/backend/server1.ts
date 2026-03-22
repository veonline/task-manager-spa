import cors from 'cors'
import express from 'express'
import { createTask, deleteTask, getAllTasks, getTaskById, patchTask, updateTask } from './db.ts'

type TaskPayload = {
  title?: string
  description?: string
  priority?: number
  done?: boolean
}

const app = express()

app.use(cors())
app.use(express.json())

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await getAllTasks()
    res.json(tasks)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.get('/tasks/:id', async (req, res) => {
  try {
    const task = await getTaskById(Number(req.params.id))
    if (!task) return res.status(404).json({ error: 'Task not found' })
    res.json(task)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.post('/tasks', async (req, res) => {
  const { title, description = '', priority = 1, done = false } = req.body as TaskPayload

  if (!title?.trim()) {
    return res.status(400).json({ error: 'title is required' })
  }

  try {
    const task = await createTask({
        title: title.trim(),
        description,
        priority,
        done,
    })
    res.status(201).json(task)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.put('/tasks/:id', async (req, res) => {
  const { title, description = '', priority = 1, done = false } = req.body as TaskPayload

  if (!title?.trim()) {
    return res.status(400).json({ error: 'title is required' })
  }

  try {
    const task = await updateTask(Number(req.params.id), {
        title: title.trim(),
        description,
        priority,
        done,
    })
    if (!task) return res.status(404).json({ error: 'Task not found' })
    res.json(task)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.patch('/tasks/:id', async (req, res) => {
  const { title, description, priority, done } = req.body as TaskPayload
  const changes: TaskPayload = {}

  if (title !== undefined) {
    if (!title.trim()) {
      return res.status(400).json({ error: 'title cannot be empty' })
    }
    changes.title = title.trim()
  }

  if (description !== undefined) changes.description = description
  if (priority !== undefined) changes.priority = priority
  if (done !== undefined) changes.done = done

  if (Object.keys(changes).length === 0) {
    return res.status(400).json({ error: 'At least one task field is required' })
  }

  try {
    const task = await patchTask(Number(req.params.id), changes)
    if (!task) return res.status(404).json({ error: 'Task not found' })
    res.json(task)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.delete('/tasks/:id', async (req, res) => {
  try {
    const deleted = await deleteTask(Number(req.params.id))
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' })
    }
    res.json({ message: 'Task deleted' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
})

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000')
})

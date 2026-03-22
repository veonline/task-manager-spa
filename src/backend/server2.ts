import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import { createTask, deleteTask, getAllTasks, getTaskById, patchTask, updateTask } from './db.ts'

type TaskPayload = {
  title?: string
  description?: string
  priority?: number
  done?: boolean
}

type TaskRequestPayload = TaskPayload & {
  id?: number
}

type SocketResponse<T> = {
  ok: boolean
  status: number
  data?: T
  error?: string
}

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: /^http:\/\/localhost:\d+$/,
  },
})

function success<T>(status: number, data: T): SocketResponse<T> {
  return { ok: true, status, data }
}

function failure(status: number, error: string): SocketResponse<never> {
  return { ok: false, status, error }
}

function parseTaskId(payload: TaskRequestPayload): number | undefined {
  if (typeof payload.id === 'number' && Number.isFinite(payload.id)) {
    return payload.id
  }

  if (typeof payload.id === 'string') {
    const parsedId = Number(payload.id)
    if (Number.isFinite(parsedId)) {
      return parsedId
    }
  }

  return undefined
}

io.on('connection', (socket) => {
  socket.emit('message', 'Task WebSocket API connected')

  socket.on('tasks:list', async (ack?: (response: SocketResponse<unknown>) => void) => {
    try {
      const tasks = await getAllTasks()
      ack?.(success(200, tasks))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })

  socket.on('tasks:get', async (payload: TaskRequestPayload, ack?: (response: SocketResponse<unknown>) => void) => {
    const taskId = parseTaskId(payload)

    if (taskId === undefined) {
      ack?.(failure(400, 'id is required'))
      return
    }

    try {
      const task = await getTaskById(taskId)
      if (!task) {
        ack?.(failure(404, 'Task not found'))
        return
      }
      ack?.(success(200, task))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })

  socket.on('tasks:create', async (payload: TaskPayload, ack?: (response: SocketResponse<unknown>) => void) => {
    const { title, description = '', priority = 1, done = false } = payload

    if (!title?.trim()) {
      ack?.(failure(400, 'title is required'))
      return
    }

    try {
      const task = await createTask({
        title: title.trim(),
        description,
        priority,
        done,
      })
      io.emit('tasks:changed', { action: 'create', task })
      ack?.(success(201, task))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })

  socket.on('tasks:update', async (payload: TaskRequestPayload, ack?: (response: SocketResponse<unknown>) => void) => {
    const taskId = parseTaskId(payload)
    const { title, description = '', priority = 1, done = false } = payload

    if (taskId === undefined) {
      ack?.(failure(400, 'id is required'))
      return
    }

    if (!title?.trim()) {
      ack?.(failure(400, 'title is required'))
      return
    }

    try {
      const task = await updateTask(taskId, {
        title: title.trim(),
        description,
        priority,
        done,
      })
      if (!task) {
        ack?.(failure(404, 'Task not found'))
        return
      }
      io.emit('tasks:changed', { action: 'update', task })
      ack?.(success(200, task))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })

  socket.on('tasks:patch', async (payload: TaskRequestPayload, ack?: (response: SocketResponse<unknown>) => void) => {
    const taskId = parseTaskId(payload)

    if (taskId === undefined) {
      ack?.(failure(400, 'id is required'))
      return
    }

    const changes: TaskPayload = {}

    if (payload.title !== undefined) {
      if (!payload.title.trim()) {
        ack?.(failure(400, 'title cannot be empty'))
        return
      }
      changes.title = payload.title.trim()
    }

    if (payload.description !== undefined) changes.description = payload.description
    if (payload.priority !== undefined) changes.priority = payload.priority
    if (payload.done !== undefined) changes.done = payload.done

    if (Object.keys(changes).length === 0) {
      ack?.(failure(400, 'At least one task field is required'))
      return
    }

    try {
      const task = await patchTask(taskId, changes)
      if (!task) {
        ack?.(failure(404, 'Task not found'))
        return
      }
      io.emit('tasks:changed', { action: 'patch', task })
      ack?.(success(200, task))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })

  socket.on('tasks:delete', async (payload: TaskRequestPayload, ack?: (response: SocketResponse<unknown>) => void) => {
    const taskId = parseTaskId(payload)

    if (taskId === undefined) {
      ack?.(failure(400, 'id is required'))
      return
    }

    try {
      const deleted = await deleteTask(taskId)
      if (!deleted) {
        ack?.(failure(404, 'Task not found'))
        return
      }
      io.emit('tasks:changed', { action: 'delete', taskId })
      ack?.(success(200, { message: 'Task deleted' }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      ack?.(failure(500, message))
    }
  })
})

server.listen(3001, () => {
  console.log('API listening on http://localhost:3001')
})

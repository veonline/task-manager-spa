import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { io } from 'socket.io-client'
import type { Task } from './task'

type SocketResponse<T> = {
  ok: boolean
  status: number
  data?: T
  error?: string
}

type TaskChangedEvent =
  | { action: 'create' | 'update' | 'patch', task: Task }
  | { action: 'delete', taskId: number }

const SOCKET_SERVER_URL = import.meta.env.VITE_SOCKET_SERVER_URL ?? 'http://localhost:3001';
const socket = io(SOCKET_SERVER_URL)
let taskChangedListenerRegistered = false

export const useTaskStore = defineStore('tasks', () => {
  const state = ref<{
    taskList: Task[]
    loading: boolean
    errorMessage: string | null
  }>({
    taskList: [],
    loading: false,
    errorMessage: null
  })

  const tasks = computed(() => state.value.taskList)
  const loading = computed(() => state.value.loading)
  const errorMessage = computed(() => state.value.errorMessage)

  function mapTaskFromSocket(task: Task): Task {
    return {
      ...task,
      done: Boolean(task.done)
    }
  }

  function getErrorMessage(error: unknown, fallbackMessage: string) {
    return error instanceof Error ? error.message : fallbackMessage
  }

  function upsertTask(task: Task) {
    const normalizedTask = mapTaskFromSocket(task)
    const targetIndex = state.value.taskList.findIndex(t => t.id == normalizedTask.id)

    if (targetIndex >= 0) {
      state.value.taskList.splice(targetIndex, 1, normalizedTask)
      return normalizedTask
    }

    state.value.taskList.push(normalizedTask)
    return normalizedTask
  }

  function removeTask(taskId: number) {
    const targetIndex = state.value.taskList.findIndex(t => t.id == taskId)
    if (targetIndex >= 0) state.value.taskList.splice(targetIndex, 1)
  }

  function emitWithAck<T>(eventName: string): Promise<T>
  function emitWithAck<T>(eventName: string, payload: object): Promise<T>
  function emitWithAck<T>(eventName: string, payload?: object): Promise<T> {
    return new Promise((resolve, reject) => {
      const onAck = (err: Error | null, response?: SocketResponse<T>) => {
        if (err) {
          reject(err)
          return
        }

        if (!response) {
          reject(new Error('Empty response from websocket server'))
          return
        }

        if (!response.ok || response.data === undefined) {
          reject(new Error(response.error ?? 'Websocket request failed'))
          return
        }

        resolve(response.data)
      }

      if (payload === undefined) {
        socket.timeout(5000).emit(eventName, onAck)
        return
      }

      socket.timeout(5000).emit(eventName, payload, onAck)
    })
  }

  async function loadTasks() {
    state.value.loading = true
    state.value.errorMessage = null

    try {
      const taskList = await emitWithAck<Task[]>('tasks:list')
      state.value.taskList = taskList.map(mapTaskFromSocket)
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to load tasks')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  async function addTask(task: Omit<Task, "id">) {
    state.value.loading = true
    state.value.errorMessage = null

    try {
      const createdTask = await emitWithAck<Task>('tasks:create', {
        title: task.title,
        description: task.description,
        priority: task.priority,
        done: task.done
      })

      upsertTask(createdTask)
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to create task')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  async function updateTask(task: Task) {
    state.value.loading = true
    state.value.errorMessage = null

    try {
      const updatedTask = await emitWithAck<Task>('tasks:update', {
        id: task.id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        done: task.done
      })

      upsertTask(updatedTask)
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to update task')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  async function deleteTask(taskId: number) {
    state.value.loading = true
    state.value.errorMessage = null

    try {
      await emitWithAck<{ message: string }>('tasks:delete', { id: taskId })

      const targetIndex = state.value.taskList.findIndex(t => t.id == taskId)
      if (targetIndex >= 0) state.value.taskList.splice(targetIndex, 1)
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to delete task')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  async function getTask(taskId: number) {
    state.value.loading = true
    state.value.errorMessage = null

    try {
      return await emitWithAck<Task>('tasks:get', { id: taskId })
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to load task')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  async function toggleTask(taskId: number) {
    const target = state.value.taskList.find(t => t.id == taskId)
    if (!target) return

    state.value.loading = true
    state.value.errorMessage = null

    try {
      const updatedTask = await emitWithAck<Task>('tasks:patch', {
        id: taskId,
        done: !target.done
      })

      upsertTask(updatedTask)
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to toggle task')
      throw error
    } finally {
      state.value.loading = false
    }
  }

  if (!taskChangedListenerRegistered) {
    socket.on('tasks:changed', (event: TaskChangedEvent) => {
      if (event.action === 'delete') {
        removeTask(event.taskId)
        return
      }

      upsertTask(event.task)
    })

    taskChangedListenerRegistered = true
  }

  loadTasks()

  return {
    tasks,
    loading,
    errorMessage,
    addTask,
    getTask,
    updateTask,
    deleteTask,
    toggleTask
  }
})

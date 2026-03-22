import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { io, type Socket } from 'socket.io-client'
import { startBackendServer } from '../test-helpers.ts'

type Task = {
  id: number
  title: string
  description: string
  priority: number
  done: boolean
}

type SocketResponse<T> = {
  ok: boolean
  status: number
  data?: T
  error?: string
}

describe('server2 websocket API', () => {
  let socket: Socket
  let stopServer = async () => {}

  beforeAll(async () => {
    const server = await startBackendServer('server2.ts')
    stopServer = server.stop

    socket = io(server.baseUrl, {
      transports: ['websocket'],
      autoConnect: false
    })

    await new Promise<void>((resolve, reject) => {
      socket.once('connect', () => resolve())
      socket.once('connect_error', reject)
      socket.connect()
    })
  })

  afterAll(async () => {
    socket?.disconnect()
    await stopServer()
  })

  function emitWithAck<T>(eventName: string): Promise<SocketResponse<T>>
  function emitWithAck<T>(eventName: string, payload: object): Promise<SocketResponse<T>>
  function emitWithAck<T>(eventName: string, payload?: object): Promise<SocketResponse<T>> {
    return new Promise((resolve, reject) => {
      const ack = (response: SocketResponse<T>) => resolve(response)

      if (payload === undefined) {
        socket.timeout(5000).emit(eventName, (err: Error | null, response: SocketResponse<T>) => {
          if (err) {
            reject(err)
            return
          }
          ack(response)
        })
        return
      }

      socket.timeout(5000).emit(eventName, payload, (err: Error | null, response: SocketResponse<T>) => {
        if (err) {
          reject(err)
          return
        }
        ack(response)
      })
    })
  }

  it('supports a basic CRUD flow including patch', async () => {
    const changedEvent = new Promise<{ action: string, task: Task }>((resolve) => {
      socket.once('tasks:changed', resolve)
    })

    const createResponse = await emitWithAck<Task>('tasks:create', {
      title: 'Websocket test task',
      description: 'created from vitest',
      priority: 3,
      done: false
    })

    expect(createResponse.ok).toBe(true)
    expect(createResponse.status).toBe(201)
    expect(createResponse.data?.title).toBe('Websocket test task')

    const createChangedEvent = await changedEvent
    expect(createChangedEvent.action).toBe('create')
    expect(createChangedEvent.task.title).toBe('Websocket test task')

    const createdTask = createResponse.data!

    const listResponse = await emitWithAck<Task[]>('tasks:list')
    expect(listResponse.ok).toBe(true)
    expect(listResponse.data?.some(task => task.id === createdTask.id)).toBe(true)

    const getResponse = await emitWithAck<Task>('tasks:get', { id: createdTask.id })
    expect(getResponse.ok).toBe(true)
    expect(getResponse.data?.description).toBe('created from vitest')

    const patchResponse = await emitWithAck<Task>('tasks:patch', {
      id: createdTask.id,
      done: true
    })
    expect(patchResponse.ok).toBe(true)
    expect(patchResponse.data?.done).toBe(true)

    const updateResponse = await emitWithAck<Task>('tasks:update', {
      id: createdTask.id,
      title: 'Websocket test task updated',
      description: 'updated from vitest',
      priority: 6,
      done: true
    })
    expect(updateResponse.ok).toBe(true)
    expect(updateResponse.data?.title).toBe('Websocket test task updated')

    const deleteResponse = await emitWithAck<{ message: string }>('tasks:delete', {
      id: createdTask.id
    })
    expect(deleteResponse.ok).toBe(true)
    expect(deleteResponse.data?.message).toBe('Task deleted')

    const missingResponse = await emitWithAck<Task>('tasks:get', { id: createdTask.id })
    expect(missingResponse.ok).toBe(false)
    expect(missingResponse.status).toBe(404)
  })

  it('returns validation errors for invalid payloads', async () => {
    const invalidCreateResponse = await emitWithAck<Task>('tasks:create', {
      title: '   '
    })
    expect(invalidCreateResponse.ok).toBe(false)
    expect(invalidCreateResponse.status).toBe(400)
    expect(invalidCreateResponse.error).toBe('title is required')

    const invalidPatchResponse = await emitWithAck<Task>('tasks:patch', {
      id: 999999
    })
    expect(invalidPatchResponse.ok).toBe(false)
    expect(invalidPatchResponse.status).toBe(400)
    expect(invalidPatchResponse.error).toBe('At least one task field is required')
  })
})

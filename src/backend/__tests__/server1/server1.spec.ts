import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { startBackendServer } from '../test-helpers.ts'

type Task = {
  id: number
  title: string
  description: string
  priority: number
  done: boolean
}

describe('server1 REST API', () => {
  let baseUrl = ''
  let stopServer = async () => { }

  beforeAll(async () => {
    const server = await startBackendServer('server1.ts')
    baseUrl = `${server.baseUrl}/tasks`
    stopServer = server.stop
  })

  afterAll(async () => {
    await stopServer()
  })

  it('supports a basic CRUD flow including patch', async () => {
    const createResponse = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'REST test task',
        description: 'created from vitest',
        priority: 2,
        done: false
      })
    })

    expect(createResponse.status).toBe(201)
    const createdTask = await createResponse.json() as Task
    expect(createdTask.title).toBe('REST test task')

    const listResponse = await fetch(baseUrl)
    expect(listResponse.status).toBe(200)
    const tasks = await listResponse.json() as Task[]
    expect(tasks.some(task => task.id === createdTask.id)).toBe(true)

    const getResponse = await fetch(`${baseUrl}/${createdTask.id}`)
    expect(getResponse.status).toBe(200)
    const fetchedTask = await getResponse.json() as Task
    expect(fetchedTask.description).toBe('created from vitest')

    const patchResponse = await fetch(`${baseUrl}/${createdTask.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        done: true
      })
    })

    expect(patchResponse.status).toBe(200)
    const patchedTask = await patchResponse.json() as Task
    expect(patchedTask.done).toBe(true)

    const updateResponse = await fetch(`${baseUrl}/${createdTask.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'REST test task updated',
        description: 'updated from vitest',
        priority: 5,
        done: true
      })
    })

    expect(updateResponse.status).toBe(200)
    const updatedTask = await updateResponse.json() as Task
    expect(updatedTask.title).toBe('REST test task updated')
    expect(updatedTask.priority).toBe(5)

    const deleteResponse = await fetch(`${baseUrl}/${createdTask.id}`, {
      method: 'DELETE'
    })
    expect(deleteResponse.status).toBe(200)

    const missingResponse = await fetch(`${baseUrl}/${createdTask.id}`)
    expect(missingResponse.status).toBe(404)
  })

  it('returns validation errors for invalid input', async () => {
    const invalidCreateResponse = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: '   '
      })
    })

    expect(invalidCreateResponse.status).toBe(400)
    expect(await invalidCreateResponse.json()).toEqual({ error: 'title is required' })

    const invalidPatchResponse = await fetch(`${baseUrl}/999999`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    })

    expect(invalidPatchResponse.status).toBe(400)
    expect(await invalidPatchResponse.json()).toEqual({ error: 'At least one task field is required' })
  })
})

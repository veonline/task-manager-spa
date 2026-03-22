import path from 'node:path'
import sqlite3 from 'sqlite3'
import { fileURLToPath } from 'node:url'

export type TaskRow = {
  id: number
  title: string
  description: string
  priority: number
  done: boolean
}

export type TaskInput = {
  title: string
  description: string
  priority: number
  done: boolean
}

export type TaskPatch = Partial<TaskInput>

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const databasePath = process.env.TASK_MANAGER_DB_PATH ?? path.join(__dirname, 'database.db')

export const db = new sqlite3.Database(databasePath)

// Create table for fresh databases.
db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY,
      title TEXT,
      description TEXT,
      priority INTEGER,
      done INTEGER NOT NULL DEFAULT 0
    )
  `)

function mapTaskRow(row: Omit<TaskRow, 'done'> & { done: number | boolean }): TaskRow {
  return {
    ...row,
    done: Boolean(row.done),
  }
}

export function getAllTasks(): Promise<TaskRow[]> {
  return new Promise((resolve, reject) => {
    db.all<Omit<TaskRow, 'done'> & { done: number | boolean }>(
      'SELECT * FROM tasks ORDER BY id',
      (err, rows) => {
        if (err) return reject(err)
        resolve(rows.map(mapTaskRow))
      }
    )
  })
}

export function getTaskById(id: number): Promise<TaskRow | undefined> {
  return new Promise((resolve, reject) => {
    db.get<Omit<TaskRow, 'done'> & { done: number | boolean }>(
      'SELECT * FROM tasks WHERE id = ?',
      [id],
      (err, row) => {
        if (err) return reject(err)
        resolve(row ? mapTaskRow(row) : undefined)
      }
    )
  })
}

export function createTask(task: TaskInput): Promise<TaskRow> {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO tasks (title, description, priority, done) VALUES (?, ?, ?, ?)',
      [task.title, task.description, task.priority, task.done ? 1 : 0],
      function (err) {
        if (err) return reject(err)
        resolve({
          id: this.lastID,
          ...task,
        })
      }
    )
  })
}

export function updateTask(id: number, task: TaskInput): Promise<TaskRow | undefined> {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE tasks SET title = ?, description = ?, priority = ?, done = ? WHERE id = ?',
      [task.title, task.description, task.priority, task.done ? 1 : 0, id],
      function (err) {
        if (err) return reject(err)
        if (this.changes === 0) return resolve(undefined)
        resolve({
          id,
          ...task,
        })
      }
    )
  })
}

export async function patchTask(id: number, changes: TaskPatch): Promise<TaskRow | undefined> {
  const currentTask = await getTaskById(id)

  if (!currentTask) {
    return undefined
  }

  const updatedTask: TaskInput = {
    title: currentTask.title,
    description: currentTask.description,
    priority: currentTask.priority,
    done: currentTask.done,
    ...changes,
  }

  return updateTask(id, updatedTask)
}

export function deleteTask(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM tasks WHERE id = ?', [id], function (err) {
      if (err) return reject(err)
      resolve(this.changes > 0)
    })
  })
}

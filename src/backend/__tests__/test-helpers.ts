import { randomUUID } from 'node:crypto'
import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { spawn, type ChildProcess } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const currentFilePath = fileURLToPath(import.meta.url)
const currentDir = path.dirname(currentFilePath)
const projectRoot = path.resolve(currentDir, '../../..')
const tempRoot = path.join(projectRoot, 'tmp', 'backend-tests')

type StartedServer = {
  baseUrl: string
  dbPath: string
  process: ChildProcess
  stop: () => Promise<void>
}

export async function startBackendServer(entryFile: 'server1.ts' | 'server2.ts'): Promise<StartedServer> {
  await mkdir(tempRoot, { recursive: true })

  const port = entryFile === 'server1.ts' ? 3000 : 3001
  const dbPath = path.join(tempRoot, `${entryFile}-${port}-${randomUUID()}.sqlite`)
  const serverProcess = spawn(
    './node_modules/.bin/ts-node-esm',
    [`src/backend/${entryFile}`],
    {
      cwd: projectRoot,
      env: {
        ...process.env,
        TASK_MANAGER_DB_PATH: dbPath,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  )

  let stdout = ''
  let stderr = ''

  serverProcess.stdout?.on('data', (chunk: Buffer | string) => {
    stdout += chunk.toString()
  })

  serverProcess.stderr?.on('data', (chunk: Buffer | string) => {
    stderr += chunk.toString()
  })

  await waitForServer(`http://127.0.0.1:${port}`, serverProcess, () => `${stdout}\n${stderr}`)

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    dbPath,
    process: serverProcess,
    async stop() {
      if (!serverProcess.killed) {
        serverProcess.kill('SIGTERM')
      }

      await new Promise<void>((resolve) => {
        if (serverProcess.exitCode !== null) {
          resolve()
          return
        }

        serverProcess.once('exit', () => resolve())
      })

      await rm(dbPath, { force: true })
    }
  }
}

async function waitForServer(
  baseUrl: string,
  serverProcess: ChildProcess,
  getLogs: () => string
) {
  const deadline = Date.now() + 15000

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) {
      throw new Error(`Server exited early.\n${getLogs()}`)
    }

    try {
      const response = await fetch(baseUrl)
      if (response.status < 500 || response.status === 404) {
        return
      }
    } catch {
      // server not ready yet
    }

    await delay(200)
  }

  throw new Error(`Timed out waiting for server at ${baseUrl}.\n${getLogs()}`)
}

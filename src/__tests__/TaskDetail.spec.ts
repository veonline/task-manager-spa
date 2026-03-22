import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import type { Task } from '@/stores/task'

const updateTaskSpy = vi.fn()
const getTaskSpy = vi.fn()
const pushSpy = vi.fn()

let taskForTest: Task | undefined

vi.mock('@/stores', () => ({
  useTaskStore: () => ({
    updateTask: updateTaskSpy,
    getTask: getTaskSpy,
    errorMessage: null,
  }),
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushSpy,
  }),
}))

import TaskDetail from '@/components/tasks/TaskDetail.vue'

describe('TaskDetail', () => {
  beforeEach(() => {
    taskForTest = {
      id: 7,
      title: 'Task title',
      done: false,
      description: 'Task description',
      priority: 4,
    }

    updateTaskSpy.mockClear()
    getTaskSpy.mockClear()
    pushSpy.mockClear()
    getTaskSpy.mockImplementation(async () => taskForTest)
  })

  it('reads the task by id and renders task fields', async () => {
    const wrapper = mount(TaskDetail, {
      props: {
        taskId: 7,
      },
    })

    await nextTick()
    expect(getTaskSpy).toHaveBeenCalledWith(7)
    expect((wrapper.find('input[type="text"]').element as HTMLInputElement).value).toBe('Task title')
    expect((wrapper.find('input[type="number"]').element as HTMLInputElement).value).toBe('4')
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('Task description')
  })

  it('updates the task and navigates back when save is clicked', async () => {
    const wrapper = mount(TaskDetail, {
      props: {
        taskId: 7,
      },
    })

    await nextTick()
    await wrapper.find('input[type="text"]').setValue('Updated title')
    await wrapper.find('input[type="number"]').setValue('9')
    await wrapper.find('textarea').setValue('Updated description')
    await wrapper.findAll('button')[1]!.trigger('click')

    expect(updateTaskSpy).toHaveBeenCalledWith({
      id: 7,
      title: 'Updated title',
      done: false,
      description: 'Updated description',
      priority: 9,
    })
    expect(pushSpy).toHaveBeenCalledWith({ name: 'tasks' })
  })

  it('navigates back without saving when cancel is clicked', async () => {
    const wrapper = mount(TaskDetail, {
      props: {
        taskId: 7,
      },
    })

    await nextTick()
    await wrapper.findAll('button')[0]!.trigger('click')

    expect(updateTaskSpy).not.toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalledWith({ name: 'tasks' })
  })

  it('renders the not found state when the task does not exist', async () => {
    taskForTest = undefined

    const wrapper = mount(TaskDetail, {
      props: {
        taskId: 99,
      },
    })

    await nextTick()
    expect(wrapper.text()).toContain("Impossibile trovare il task con l'id: 99")
    expect(updateTaskSpy).not.toHaveBeenCalled()
  })
})

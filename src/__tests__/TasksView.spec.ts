import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import type { Task } from '@/stores/task'

const pushSpy = vi.fn()
const loadTasksSpy = vi.fn()
const toggleTaskSpy = vi.fn()
const deleteTaskSpy = vi.fn()

const testTasks = ref<Task[]>([])

vi.mock('pinia', () => ({
  storeToRefs: (store: { tasks: typeof testTasks }) => ({
    tasks: store.tasks,
  }),
}))

vi.mock('@/stores', () => ({
  useTaskStore: () => ({
    tasks: testTasks,
    loadTasks: loadTasksSpy,
    toggleTask: toggleTaskSpy,
    deleteTask: deleteTaskSpy,
  }),
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushSpy,
  }),
}))

import TasksView from '@/views/TasksView.vue'

describe('TasksView', () => {
  beforeEach(() => {
    testTasks.value = [
      {
        id: 1,
        title: 'First task',
        done: false,
        description: 'First description',
        priority: 1,
      },
      {
        id: 2,
        title: 'Second task',
        done: true,
        description: 'Second description',
        priority: 5,
      },
    ]

    loadTasksSpy.mockClear()
    toggleTaskSpy.mockClear()
    deleteTaskSpy.mockClear()
    pushSpy.mockClear()
  })

  it('loads tasks on mount and renders the task list', () => {
    const wrapper = mount(TasksView, {
      global: {
        stubs: {
          RouterView: {
            template: '<div data-test="tasks-child-route"></div>',
          },
        },
      },
    })

    expect(loadTasksSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Lista dei Task')
    expect(wrapper.find('[data-test="tasks-child-route"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('First task')
    expect(wrapper.text()).toContain('Second task')
    expect(wrapper.text()).toContain('1')
    expect(wrapper.text()).toContain('5')
    expect(wrapper.text()).toContain('Segna come fatto')
    expect(wrapper.text()).toContain('Fatto')
  })

  it('calls store actions when toggle and delete are clicked', async () => {
    const wrapper = mount(TasksView, {
      global: {
        stubs: {
          RouterView: true,
        },
      },
    })
    const buttons = wrapper.findAll('button')

    await buttons[0]!.trigger('click')
    await buttons[1]!.trigger('click')

    expect(toggleTaskSpy).toHaveBeenCalledWith(1)
    expect(deleteTaskSpy).toHaveBeenCalledWith(1)
  })

  it('navigates to task details when the task title is clicked', async () => {
    const wrapper = mount(TasksView, {
      global: {
        stubs: {
          RouterView: true,
        },
      },
    })

    await wrapper.findAll('.title a')[0]!.trigger('click')

    expect(pushSpy).toHaveBeenCalledWith({
      name: 'task:details',
      params: { taskId: 1 },
    })
  })
})

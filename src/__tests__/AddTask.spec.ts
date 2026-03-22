import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

const addTaskSpy = vi.fn()
const pushSpy = vi.fn()

vi.mock('@/stores', () => ({
  useTaskStore: () => ({
    addTask: addTaskSpy,
  }),
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushSpy,
  }),
}))

import AddTask from '@/components/tasks/AddTask.vue'

describe('AddTask', () => {
  beforeEach(() => {
    addTaskSpy.mockClear()
    pushSpy.mockClear()
  })

  it('initializes the draft title from v-model', () => {
    const wrapper = mount(AddTask, {
      props: {
        modelValue: 'Draft title from parent',
      },
    })

    expect((wrapper.find('input[type="text"]').element as HTMLInputElement).value).toBe('Draft title from parent')
  })

  it('clears the parent draft and navigates back on cancel', async () => {
    const wrapper = mount(AddTask, {
      props: {
        modelValue: 'Draft title from parent',
      },
    })

    await wrapper.findAll('button')[0]!.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
    expect(addTaskSpy).not.toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalledWith({ name: 'tasks' })
  })

  it('saves the task, clears the parent draft and navigates back', async () => {
    const wrapper = mount(AddTask, {
      props: {
        modelValue: 'Draft title from parent',
      },
    })

    await wrapper.find('input[type="text"]').setValue('Created title')
    await wrapper.find('input[type="number"]').setValue('3')
    await wrapper.find('textarea').setValue('Created description')
    await wrapper.findAll('button')[1]!.trigger('click')

    expect(addTaskSpy).toHaveBeenCalledWith({
      title: 'Created title',
      description: 'Created description',
      priority: 3,
      done: false,
    })
    expect(wrapper.emitted('update:modelValue')).toEqual([
      ['Created title'],
      ['']
    ])
    expect(pushSpy).toHaveBeenCalledWith({ name: 'tasks' })
  })
})

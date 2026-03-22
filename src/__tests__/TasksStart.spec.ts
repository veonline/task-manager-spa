import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

const pushSpy = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushSpy,
  }),
}))

import TasksStart from '@/components/tasks/TasksStart.vue'

describe('TasksStart', () => {
  beforeEach(() => {
    pushSpy.mockClear()
  })

  it('emits the draft title through v-model', async () => {
    const wrapper = mount(TasksStart, {
      props: {
        modelValue: '',
      },
    })

    await wrapper.find('input').setValue('New task title')

    expect(wrapper.emitted('update:modelValue')).toEqual([['New task title']])
  })

  it('navigates to the add task route', async () => {
    const wrapper = mount(TasksStart, {
      props: {
        modelValue: 'Draft title',
      },
    })

    await wrapper.find('button').trigger('click')

    expect(pushSpy).toHaveBeenCalledWith({ name: 'task:new' })
  })
})

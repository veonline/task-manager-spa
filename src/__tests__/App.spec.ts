import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@/layouts/layout1.vue', () => ({
  default: {
    name: 'Layout1',
    template: '<div data-test="layout1-stub">Layout1 Stub</div>',
  },
}))

import App from '@/App.vue'

describe('App', () => {
  it('mounts and renders Layout1', () => {
    const wrapper = mount(App)

    expect(wrapper.find('[data-test="layout1-stub"]').exists()).toBe(true)
  })
})

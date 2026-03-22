import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Footer from '@/components/footer.vue'

describe('Footer', () => {
  it('mounts and renders the course label', () => {
    const wrapper = mount(Footer)

    expect(wrapper.text()).toContain('Corso Web Development')
  })
})

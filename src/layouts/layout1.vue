<template>

  <header>
    <NavBar />
  </header>
  <main>
    <RouterView />
  </main>
  <Footer />

</template>

<script lang="ts">
import { defineComponent } from 'vue';
import navbar from '@/components/navbar.vue';
import footer from '@/components/footer.vue';

export default defineComponent({
  components: {
    NavBar: navbar,
    Footer: footer
  },
  setup() {

  }
})
</script>
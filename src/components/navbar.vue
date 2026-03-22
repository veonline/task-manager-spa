<template>
  <nav class="navbar">

    <img src="/logo.png" alt="Logo Task Manager" class="logo">

    <div class="nav-links">

      <!-- 
      <a href="index.html">Home</a>
      <a href="tasks.html">Tasks</a>
      <a href="contact.html">Contatti</a> 
      -->


      <RouterLink :to="{ name: 'home' }" activeClass="is-active">Home</RouterLink>
      <RouterLink :to="{ name: 'tasks' }" activeClass="is-active">Tasks</RouterLink>
      <!-- <RouterLink :to="{ name: 'task:start' }" activeClass="is-active">Tasks</RouterLink> -->
      <RouterLink :to="{ name: 'contacts' }" activeClass="is-active">Contatti</RouterLink>


      <!-- <a @click="goTo('home')">Home</a>
      <a @click="goTo('tasks')">Tasks</a>
      <a @click="goTo('contacts')">Contatti</a> -->

    </div>
  </nav>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useRouter } from 'vue-router';


export default defineComponent({
  setup() {
    const router = useRouter();

    function goTo(name: string) {
      router.push({ name })
    }

    return {
      goTo
    }
  }
})
</script>
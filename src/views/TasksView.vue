<template>
  <h1>Lista dei Task</h1>

  <!-- <RouterView v-slot="{ Component, route }">
    <component :is="Component" v-if="route.name === 'tasks' || route.name === 'task:start'" v-model="newTaskTitle" />
    <component :is="Component" v-else-if="route.name === 'task:new'" :task-title="newTaskTitle" />
    <component :is="Component" v-else />
  </RouterView> -->

  <section>
    <div class="task-input">
      <button @click="createNewTask">Aggiungi nuovo task</button>
    </div>
  </section>

  <section class="task-list">

    <ul>
      <li v-for="task in tasks" :key="task.id">
        <span class="priority">{{ task.priority }}</span>
        <span class="title">
          <a @click="goToTaskDetails(task.id)">{{ task.title }}</a>
        </span>
        <div class=" actions">
          <button class="toggle-button" @click="toggleTask(task.id)">
            {{ task.done ? "Fatto" : "Segna come fatto" }}
          </button>
          <button class="delete-btn" @click="deleteTask(task.id)">
            Elimina
          </button>
        </div>
      </li>
    </ul>

  </section>

</template>

<script lang="ts">
import { useTaskStore } from '@/stores';
import { defineComponent, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';

export default defineComponent({
  setup() {
    const taskStore = useTaskStore();
    const { tasks } = storeToRefs(taskStore);
    const { toggleTask, deleteTask } = taskStore;

    const router = useRouter()
    function goToTaskDetails(id: number) {
      router.push({ name: "task:details", params: { taskId: id } })
    }

    const newTaskTitle = ref('')

    function createNewTask() {
      router.push({ name: "task:new" })
    }

    return {
      tasks,
      toggleTask,
      deleteTask,
      goToTaskDetails,
      newTaskTitle,
      createNewTask
    }
  }
})
</script>

<style lang="less" scoped>
.priority {
  flex: 0 0 auto;
  text-align: left;
  white-space: nowrap;
}

.title {
  flex: 1;
  text-align: left;
  min-width: 0;
}
</style>

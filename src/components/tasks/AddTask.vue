<template>
  <section class="task-detail">
    <div>
      <label>
        Titolo
        <input type="text" v-model="taskTitle">
      </label>
      <label>
        Priorità
        <input type="number" min="1" max="10" step="1" v-model="task.priority">
      </label>
    </div>
    <div>
      <label>
        Descrizione
        <textarea v-model="task.description"></textarea>
      </label>
    </div>
    <div class="task-input">
      <button @click="goBack">Annulla</button>
      <button @click="save">Salva</button>
    </div>
  </section>
</template>
<script lang="ts">
import { useTaskStore } from '@/stores';
import type { Task } from '@/stores/task';
import { computed, defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';

export default defineComponent({
  props: {
    taskTitle: { type: String, default: '' }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const taskStore = useTaskStore();
    const { addTask } = taskStore;

    const task = ref<Omit<Task, "id">>({
      description: "",
      done: false,
      priority: 1,
      title: props.taskTitle
    })

    const taskTitle = computed({
      get: () => task.value.title,
      set: (value: string) => {
        task.value.title = value
        emit('update:modelValue', value)
      }
    })

    const router = useRouter()
    function goBack() {
      emit('update:modelValue', '')
      router.push({ name: "tasks" })
    }
    async function save() {
      if (task.value)
        await addTask(task.value);
      emit('update:modelValue', '')
      router.push({ name: "tasks" })
    }

    return {
      task,
      taskTitle,
      goBack,
      save
    }
  }
})
</script>

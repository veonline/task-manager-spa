<template>
  <section class="task-detail" v-if="task">
    <div>
      <label>
        Titolo
        <input type="text" v-model="task.title">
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
  <section class="task-detail" v-else>
    Impossibile trovare il task con l'id: {{ taskId }}
    <br />
    {{ errorMessage }}
  </section>
</template>

<script lang="ts">
import { useTaskStore } from '@/stores';
import type { Task } from '@/stores/task';
import { defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';


export default defineComponent({
  props: {
    taskId: { type: Number, required: true }
  },
  setup(props) {
    const taskStore = useTaskStore();
    const { getTask, updateTask, errorMessage } = taskStore;

    const task = ref<Task | null>(null);
    getTask(props.taskId).then(t => task.value = t)

    const router = useRouter()
    function goBack() {
      router.push({ name: "tasks" })
    }
    async function save() {
      if (task.value)
        await updateTask(task.value);
      router.push({ name: "tasks" })
    }

    return {
      task,
      goBack,
      save,
      errorMessage
    }
  }
})

</script>

<style scoped lang="less">
.task-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;

  >div {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  label {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    font-weight: 600;
  }

  input,
  textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 10px;
    font: inherit;
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }
}
</style>

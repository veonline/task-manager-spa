<template>
  <section>
    <div class="task-input">
      <input type="text" placeholder="Nuovo task" v-model="draftTitle">
      <button type="button" @click="createNewTask">Aggiungi</button>
    </div>
  </section>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { useRouter } from 'vue-router';

export default defineComponent({
  props: {
    modelValue: { type: String, default: '' }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const router = useRouter();

    const draftTitle = computed({
      get: () => props.modelValue,
      set: (value: string) => emit('update:modelValue', value)
    })

    function createNewTask() {
      router.push({ name: 'task:new' })
    }

    return {
      draftTitle,
      createNewTask
    }
  }
})
</script>

import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Task } from './task';



export const useTaskStore = defineStore('tasks', () => {

  const state = ref<{
    taskList: Task[]
    loading: boolean
    errorMessage: string | null
  }>({
    taskList: [],
    loading: false,
    errorMessage: null
  });

  const tasks = computed(() => {
    return state.value.taskList
  })
  const loading = computed(() => state.value.loading)
  const errorMessage = computed(() => state.value.errorMessage)


  async function loadTasks() {
    if (state.value.taskList.length == 0)
      state.value = {
        ...state.value,
        taskList: [
          {
            id: 1,
            title: "Ripassare HTML semantico",
            done: false,
            description: "",
            priority: 1
          },
          {
            id: 2,
            title: "Preparare esercizi su Flexbox",
            done: true,
            description: "",
            priority: 1
          },
          {
            id: 3,
            title: "Correggere consegne del modulo CSS",
            done: false,
            description: "",
            priority: 1
          },
          {
            id: 4,
            title: "Creare demo su eventi JavaScript",
            done: false,
            description: "",
            priority: 1
          },
          {
            id: 5,
            title: "Aggiornare slide su ES Modules",
            done: true,
            description: "",
            priority: 1
          }
        ]
      }
  }

  function addTask(task: Omit<Task, "id">) {
    const nextid = state.value.taskList.reduce((acc, curr) => acc >= curr.id ? acc : curr.id, 0)
    state.value.taskList.push({ ...task, id: nextid + 1 });
  }

  async function getTask(taskId: number): Promise<Task> {
    return new Promise((resolve, reject) => {
      const t = state.value.taskList.find(t => t.id == taskId)
      if (!t) {
        state.value.errorMessage = 'Unable to update task';
        reject();

      } else {
        resolve(t);
      }
    })
  }

  function updateTask(task: Task) {
    const target = state.value.taskList.find(t => t.id == task.id);
    if (target) Object.assign(target, task)
  }


  function deleteTask(taskId: number) {
    const targetIndex = state.value.taskList.findIndex(t => t.id == taskId);
    if (targetIndex >= 0) state.value.taskList.splice(targetIndex, 1)
  }

  function toggleTask(taskId: number) {
    const target = state.value.taskList.find(t => t.id == taskId);
    if (target) target.done = !target.done;
  }

  loadTasks()

  return {
    tasks,
    loading,
    errorMessage,
    addTask,
    getTask,
    updateTask,
    deleteTask,
    toggleTask
  }
})

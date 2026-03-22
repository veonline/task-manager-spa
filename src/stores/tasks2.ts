import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Task } from './task';

const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL;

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

  function mapTaskFromApi(task: Task): Task {
    return {
      ...task,
      done: Boolean(task.done)
    };
  }

  function getErrorMessage(error: unknown, fallbackMessage: string) {
    return error instanceof Error ? error.message : fallbackMessage
  }

  function upsertTask(task: Task) {
    const normalizedTask = mapTaskFromApi(task)
    const targetIndex = state.value.taskList.findIndex(t => t.id == normalizedTask.id)

    if (targetIndex >= 0) {
      state.value.taskList.splice(targetIndex, 1, normalizedTask)
      return normalizedTask
    }

    state.value.taskList.push(normalizedTask)
    return normalizedTask
  }

  async function loadTasks() {
    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Unable to load tasks');

      const taskList = await response.json() as Task[];

      state.value.taskList = taskList.map(mapTaskFromApi);
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to load tasks');
      throw error;
    } finally {
      state.value.loading = false;
    }
  }

  async function addTask(task: Omit<Task, "id">) {
    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority,
          done: task.done
        })
      });

      if (!response.ok) throw new Error('Unable to create task');

      const createdTask = await response.json() as Task;
      upsertTask(createdTask);
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to create task');
      throw error;
    } finally {
      state.value.loading = false;
    }
  }

  async function updateTask(task: Task) {
    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(`${API_BASE_URL}/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority,
          done: task.done
        })
      });

      if (!response.ok) throw new Error('Unable to update task');

      const updatedTask = await response.json() as Task;
      upsertTask(updatedTask);
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to update task');
      throw error;
    } finally {
      state.value.loading = false;
    }
  }


  async function deleteTask(taskId: number) {
    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(`${API_BASE_URL}/${taskId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Unable to delete task');

      const targetIndex = state.value.taskList.findIndex(t => t.id == taskId);
      if (targetIndex >= 0) state.value.taskList.splice(targetIndex, 1);
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to delete task');
      throw error;
    } finally {
      state.value.loading = false;
    }
  }

  async function getTask(taskId: number) {
    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(`${API_BASE_URL}/${taskId}`);
      if (!response.ok) throw new Error('Unable to load task');

      return await response.json() as Task;
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to load task');
      throw error;
    } finally {
      state.value.loading = false;
    }
  }

  async function toggleTask(taskId: number) {
    const target = state.value.taskList.find(t => t.id == taskId);
    if (!target) return;

    state.value.loading = true;
    state.value.errorMessage = null;

    try {
      const response = await fetch(`${API_BASE_URL}/${target.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          done: !target.done
        })
      });

      if (!response.ok) throw new Error('Unable to toggle task');

      const updatedTask = await response.json() as Task;
      upsertTask(updatedTask);
    } catch (error) {
      state.value.errorMessage = getErrorMessage(error, 'Unable to toggle task');
      throw error;
    } finally {
      state.value.loading = false;
    }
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

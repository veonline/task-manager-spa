import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("@/views/HomeView.vue")
    },
    {
      path: "/tasks",
      name: "tasks",
      component: () => import("@/views/TasksView.vue"),
    },
    // {
    //   path: "/tasks",
    //   component: () => import("@/views/TasksView.vue"),
    //   children: [
    //     {
    //       path: "",
    //       name: "tasks",
    //       component: () => import("@/components/tasks/TasksStart.vue")
    //     },
    //     {
    //       path: "new",
    //       name: "task:new",
    //       component: () => import("@/components/tasks/AddTask.vue")
    //     },
    //     // {
    //     //   path: ":taskId",
    //     //   name: "task:details",
    //     //   component: () => import("@/components/tasks/TaskDetail.vue"),
    //     //   props: true
    //     // }
    //   ]
    // },
    {
      path: "/task/new",
      name: "task:new",
      component: () => import("@/components/tasks/AddTask.vue")
    },
    {
      path: "/tasks/:taskId",
      name: "task:details",
      component: () => import("@/components/tasks/TaskDetail.vue"),
      props: true
    },
    {
      path: "/contacts",
      name: "contacts",
      component: () => import("@/views/Contacts.vue")
    }

  ]
})


export default router

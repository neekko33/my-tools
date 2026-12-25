import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/pages/Home.vue'),
  },
  {
    path: '/log',
    name: 'Log',
    component: () => import('@/pages/Log.vue'),
  },
  {
    path: '/ip',
    name: 'IP',
    component: () => import('@/pages/IP.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

export default router

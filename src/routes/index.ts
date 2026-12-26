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
    meta: { title: 'Heroku 日志阅读器' },
    component: () => import('@/pages/Log.vue'),
  },
  {
    path: '/ip',
    name: 'IP',
    meta: { title: 'IP 白名单编辑器' },
    component: () => import('@/pages/IP.vue'),
  },
  {
    path: '/json',
    name: 'JSON',
    meta: { title: 'JSON 格式化' },
    component: () => import('@/pages/JSON.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

export default router

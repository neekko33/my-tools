import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import VueVirtualScroller from 'vue-virtual-scroller'
import router from './routes'

const app = createApp(App)

// @ts-ignore
app.use(VueVirtualScroller)
app.use(router)

app.mount('#app')

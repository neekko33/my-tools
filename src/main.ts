import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import VueVirtualScroller from 'vue-virtual-scroller'

const app = createApp(App)

// @ts-ignore
app.use(VueVirtualScroller)

app.mount('#app')

import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ScienceLab from './components/ScienceLab.vue'
import './style.css'
export default { extends: DefaultTheme, enhanceApp({ app }) { app.component('ScienceLab', ScienceLab) } } satisfies Theme

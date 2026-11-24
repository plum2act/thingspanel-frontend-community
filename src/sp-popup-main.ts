/**
 * [yaems] SmartPark 独立弹出页入口
 *
 * 复用主框架 @/locales 的 i18n 实例(已加载所有 langs/*.json),
 * 然后用 mergeLocaleMessage 把 smart-park.json 合并到 smartPark 命名空间。
 *
 * 访问方式:新窗口打开 http://localhost:5002/sp-popup.html
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import 'gridstack/dist/gridstack.css'
import 'gridstack/dist/gridstack-extra.css'
import './plugins/assets'

// 主框架的 i18n 实例(包含已 globEager 加载的全部 langs/*.json)
import { i18n } from '@/locales'

import zhSmart from '@/locales/langs/zh-cn/smart-park.json'
import enSmart from '@/locales/langs/en-us/smart-park.json'

// 合并 smartPark 命名空间(防止同名 json 覆盖)
i18n.global.mergeLocaleMessage('zh-CN', { smartPark: zhSmart })
i18n.global.mergeLocaleMessage('en-US', { smartPark: enSmart })

// 按浏览器语言设置(主框架默认从 localStorage,popup 场景下覆盖)
if (typeof navigator !== 'undefined') {
  const lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
  i18n.global.locale.value = lang
}

;(window as any).__sp_setLocale = (loc: 'zh-CN' | 'en-US') => {
  i18n.global.locale.value = loc
}

import SpApp from '@/smart-park/index.vue'

const app = createApp(SpApp)
app.use(createPinia())
app.use(i18n)
app.mount('#app')

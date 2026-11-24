import { addAPIProvider, disableCache } from '@iconify/vue'

/**
 * [yaems] 禁用 iconify 在线 API
 *
 * 默认情况下 @iconify/vue 会向 https://api.iconify.design / api.simplesvg.com /
 * api.unisvg.com 请求图标 SVG。本项目使用本地 svg-icon 资源 + unplugin-icons
 * 自动 import,不需要在线 API。
 *
 * 通过给 '' provider 设置 resources: [] 让任何 <Icon icon="..."/> 在线图标
 * 都返回空,从而阻断外部请求。
 *
 * 如确实需要在线图标(临时调试),可设置 VITE_ICONIFY_URL=http://your-server。
 */
export function setupIconifyOffline() {
  const { VITE_ICONIFY_URL } = import.meta.env

  if (VITE_ICONIFY_URL) {
    addAPIProvider('', { resources: [VITE_ICONIFY_URL] })
    disableCache('all')
  } else {
    // 禁用默认在线 API,杜绝对 api.iconify.design 等的请求
    addAPIProvider('', { resources: [] })
  }
}

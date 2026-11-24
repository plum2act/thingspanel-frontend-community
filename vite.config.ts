import process from 'node:process'
import http from 'node:http'
import { URL, fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import dayjs from 'dayjs'
import svgLoader from 'vite-svg-loader'
import { setupVitePlugins } from './build/plugins'
import { createViteProxy } from './build/config'

export default defineConfig(configEnv => {
  const viteEnv = loadEnv(configEnv.mode, process.cwd()) as unknown as Env.ImportMeta

  const buildTime = dayjs().format('YYYY-MM-DD HH:mm:ss')

  return {
    base: viteEnv.VITE_BASE_URL,
    resolve: {
      alias: {
        '~': fileURLToPath(new URL('./', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        './src/utils/Logger.ts': './src/utils/Logger.ts'
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "./src/styles/scss/global.scss" as *;`
        }
      }
    },
    plugins: [...setupVitePlugins(viteEnv), svgLoader(), {
      // backend 不可达时,兜底 auth/login/路由初始化所需的 API,避免页面卡 500;
      // backend 可达(127.0.0.1:9999,探测结果缓存 5s)时全部放行走真实 proxy
      name: 'yaems-backend-fallback',
      configureServer(server) {
        // 前端 response.data.code === 200 才算成功,这里返回 200
        const mockJson = (data: unknown) => {
          return JSON.stringify({ code: 200, data, message: 'ok' })
        }
        let backendUpCache: { up: boolean; at: number } | null = null
        const BACKEND_PROBE_MS = 5000
        const probeBackend = (cb: (up: boolean) => void) => {
          if (backendUpCache && Date.now() - backendUpCache.at < BACKEND_PROBE_MS) {
            cb(backendUpCache.up)
            return
          }
          const req = http.get(
            { host: '127.0.0.1', port: 9999, path: '/', timeout: 800 },
            (r: any) => {
              backendUpCache = { up: true, at: Date.now() }
              r.resume()
              cb(true)
            }
          )
          req.on('timeout', () => {
            req.destroy()
            backendUpCache = { up: false, at: Date.now() }
            cb(false)
          })
          req.on('error', () => {
            backendUpCache = { up: false, at: Date.now() }
            cb(false)
          })
        }
        // 具体 mock:后端不可达时返回 data;可达时 next() 交给 proxy
        const mockWhenBackendDown = (path: string, data: unknown) => {
          server.middlewares.use(path, (_req, res, next) => {
            probeBackend(up => {
              if (up) {
                next()
                return
              }
              res.statusCode = 200
              res.setHeader('Content-Type', 'application/json')
              res.end(mockJson(data))
            })
          })
        }

        mockWhenBackendDown('/proxy-default/logo', { list: [] })
        mockWhenBackendDown('/proxy-default/user/info', { id: 'guest', userName: 'Guest', authority: 'TENANT_ADMIN' })
        mockWhenBackendDown('/proxy-default/user/navigate', [])
        mockWhenBackendDown('/proxy-default/user/logout', null)
        // 登录页:租户初始化状态(has_admin:true → 走正常登录,不跳 market 注册页)
        mockWhenBackendDown('/proxy-default/tenant/setup-state', { has_admin: true, entry: 'login' })
        // 登录页:功能开关(空数组=注册/验证码关闭)
        mockWhenBackendDown('/proxy-default/sys_function', [])
        // 菜单(后端不可达时):字段对齐 management.adapter.ts 的 replaceKeys()
        // 注:smart-park 不进菜单 —— 独立弹出页入口为 /sp-popup.html
        mockWhenBackendDown('/proxy-default/ui_elements/menu', {
          list: [
            {
              id: 'home-menu',
              parent_id: '0',
              param1: '/home',
              element_code: 'home',
              element_type: 2,
              description: '首页',
              multilingual: 'route.home',
              param2: 'mdi:monitor-dashboard',
              param3: '0',
              orders: 1,
              is_enabled: 'enabled',
              activate_flag: 'active'
            }
          ]
        })

        // [通用兜底] 其余 /proxy-default/* GET 接口:后端不可达 → {code:200,data:null},
        // 避免 axios-retry 打满 3 次 500;POST/PUT/DELETE 一律走真实(登录假成功更糟)
        server.middlewares.use('/proxy-default', (req, res, next) => {
          if (req.method !== 'GET') {
            next()
            return
          }
          probeBackend(up => {
            if (up) {
              next()
              return
            }
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(mockJson(null))
          })
        })
      }
    }],
    server: {
      host: '0.0.0.0',
      port: 5002,
      open: true,
      proxy: createViteProxy(viteEnv),
      fs: {
        cachedChecks: false
      },
      // [yaems] 禁用 Permissions Policy 中的 unload 限制
      // 解决:vue-router 内部 listen() 调用 window.addEventListener('pagehide', ...) 触发 [Violation] 警告
      // 注:page-hide / document-domain 不是有效 feature 名,只写 unload=*
      headers: {
        'Permissions-Policy': 'unload=*'
      },
      watch: {
        // 开启轮询模式
        usePolling: true
      }
    },
    preview: {
      port: 9725
    },
    build: {
      // 提高块大小警告阈值
      chunkSizeWarningLimit: 4000, 
      sourcemap: false,
      reportCompressedSize: false,
      // sourcemap: viteEnv.VITE_SOURCE_MAP === 'Y',
      commonjsOptions: {
        ignoreTryCatch: false
      },
      // 内存优化配置
      rollupOptions: {
        // 限制并行处理数量以减少内存使用
        maxParallelFileOps: 2,
        // 多页入口:主应用 + 智慧园区驾驶舱独立弹窗页(dev 下直接访问 /sp-popup.html,
        // prod 构建必须在 input 显式注册,否则 dist 只产出 index.html)
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          'sp-popup': fileURLToPath(new URL('./sp-popup.html', import.meta.url))
        },
        output: {
          // 手动分包以减少单个包的大小
          manualChunks: {
            // 将大型第三方库分离
            'vendor-vue': ['vue', 'vue-router', 'pinia'],
            'vendor-ui': ['naive-ui'],
            'vendor-charts': ['@antv/g2', '@antv/data-set'],
            'vendor-utils': ['dayjs', 'lodash-es']
          }
        }
      }
    },
    define: {
      BUILD_TIME: JSON.stringify(buildTime)
    },
    lintOnSave: false
  }
})

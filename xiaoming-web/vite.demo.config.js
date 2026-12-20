// 仅供静态演示。常规 build 使用 vite.config.js 和真实 API。
import base from './vite.config.js'
import { copyFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pages } from './demo/menu.js'

const output = resolve('dist-demo')
const views = pages.filter(p=>!p.component.startsWith('ai/')).map(p => '../views/' + p.component + '.vue')
const demos = pages.filter(p=>p.component.startsWith('ai/')).map(p=>
  "viewModules['../views/" + p.component + ".vue'] = () => import('../../demo/Assistant.vue')"
).join('\n')
const plugin = {
  name: 'xiaoming-readonly-demo',
  enforce: 'pre',
  transform(src, file) {
    const id = file.replaceAll('\\','/')
    if (id.endsWith('/src/utils/auth.js')) {
      return "export const getToken=()=> 'visitor', setToken=()=>{}, removeToken=()=>{}"
    }
    if (id.endsWith('/src/utils/request.js')) {
      if (!src.includes('axios.create({')) this.error('Missing demo adapter entry')
      return "import adapter from '../../demo/adapter.js'\n" + src.replace('axios.create({', 'axios.create({ adapter,')
    }
    if (id.endsWith('/src/router/index.js')) {
      return src.replaceAll('createWebHistory','createWebHashHistory')
        .replace("import.meta.glob('../views/**/*.vue')", 'import.meta.glob(' + JSON.stringify(views) + ')\n' + demos)
        .replace(/const constantRoutes = \[[\s\S]*?(?=  \{\s+path: '\/',)/, 'const constantRoutes = [\n')
        .replace(/\{\s+path: 'profile',[\s\S]*?\},\s+(?=\{\s+path: 'messages')/, '')
        .replace(/constantRoutes\.push\([\s\S]*?(?=const router = createRouter)/, "export const SCREEN_SHARE_PATH = '/screen-share/'\n")
        .replace('const userStore = useUserStore()', "if (['/login','/im-login','/im-callback','/profile'].includes(to.path)) return '/dashboard'\n  const userStore = useUserStore()")
    }
    if (id.endsWith('/src/views/dashboard/index.vue')) {
      return src.replace('<script setup>', "<script setup>\nimport AiEntry from '../../../demo/AiEntry.vue'")
        .replace('<!-- 经营数据：', '<AiEntry />\n    <!-- 经营数据：')
    }
    if (id.endsWith('/src/layout/components/HeaderBar.vue')) {
      return src.replace(/<a-menu-item key="profile"[\s\S]*?<\/a-menu-item>/,'')
        .replace(/<a-menu-divider \/>\s*<a-menu-item key="logout"[\s\S]*?<\/a-menu-item>/,'')
    }
    if (id.endsWith('/src/utils/uiSettings.js')) return src.replace('layout: LayoutMode.MIX,','layout: LayoutMode.SIDE,')
  },
  transformIndexHtml(html) {
    return html.replace('<head>', `<head>
      <meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; form-action 'none'; base-uri 'none'">`)
  },
  closeBundle() {
    for (const f of ['LICENSE', 'NOTICE', 'MODIFICATIONS.md']) copyFileSync(resolve('..', f), resolve(output, f))
    writeFileSync(resolve(output,'.nojekyll'),'')
  }
}
export default {
  ...base,
  base: './',
  plugins: [plugin,...base.plugins],
  build: {...base.build, outDir:output, sourcemap:false}
}

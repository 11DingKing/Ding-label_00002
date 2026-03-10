import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme as antdTheme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import { useSettingsStore } from './store/settingsStore'
import './styles/global.scss'

// 浏览器环境下提供 electronAPI 的 fallback，避免运行时报错
if (!(window as any).electronAPI) {
  (window as any).electronAPI = {
    file: {
      read: async () => ({ success: true, content: '# 示例文档\n\n这是一个演示文档。' }),
      write: async () => ({ success: true }),
      open: async () => ({ success: false }),
      openFolder: async () => ({ success: false }),
      saveAs: async () => ({ success: false }),
      list: async () => ({ success: true, files: [] }),
      saveDialog: async () => ({ success: false }),
      exportDialog: async () => ({ success: false }),
      exists: async () => ({ success: true, exists: false }),
      create: async () => ({ success: false }),
      delete: async () => ({ success: false }),
      rename: async () => ({ success: false }),
    },
    export: {
      html: async () => ({ success: false }),
    },
    window: {
      isMaximized: async () => ({ success: true, isMaximized: false }),
      minimize: async () => ({ success: true }),
      maximize: async () => ({ success: true }),
      close: async () => ({ success: true }),
    },
    shell: {
      openExternal: async () => {},
    },
  }
}

const Root: React.FC = () => {
  const { settings } = useSettingsStore()
  const isDark = settings.theme === 'dark'

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
        },
        components: {
          Button: {
            borderRadius: 6
          },
          Input: {
            borderRadius: 6
          },
          Modal: {
            borderRadiusLG: 8
          }
        }
      }}
    >
      <App />
    </ConfigProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)

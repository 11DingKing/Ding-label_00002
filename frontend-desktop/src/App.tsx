import React, { useEffect } from 'react'
import { useSettingsStore } from './store/settingsStore'
import TitleBar from './components/TitleBar/TitleBar'
import Sidebar from './components/Sidebar/Sidebar'
import EditorArea from './components/EditorArea/EditorArea'
import WelcomeScreen from './components/WelcomeScreen/WelcomeScreen'
import { useFileStore } from './store/fileStore'
import './App.scss'

const App: React.FC = () => {
  const { settings } = useSettingsStore()
  const { rootPath } = useFileStore()

  useEffect(() => {
    document.body.className = `theme-${settings.theme}`
  }, [settings.theme])

  return (
    <div className="app">
      <TitleBar />
      <div className="app-content">
        {rootPath ? (
          <>
            <Sidebar />
            <EditorArea />
          </>
        ) : (
          <WelcomeScreen />
        )}
      </div>
    </div>
  )
}

export default App

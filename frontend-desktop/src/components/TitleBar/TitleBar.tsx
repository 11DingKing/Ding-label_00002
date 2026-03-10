import React, { useState, useEffect } from "react";
import { Tooltip } from "antd";
import {
  MinusOutlined,
  BorderOutlined,
  CloseOutlined,
  BlockOutlined,
  SunOutlined,
  MoonOutlined,
} from "@ant-design/icons";
import { useSettingsStore } from "../../store/settingsStore";
import { useFileStore } from "../../store/fileStore";
import "../../types/electron.d";
import "./TitleBar.scss";

const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;

const TitleBar: React.FC = () => {
  const { settings, toggleTheme } = useSettingsStore();
  const { rootPath, activeFilePath, openFiles } = useFileStore();
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const checkMaximized = async () => {
      const result = await window.electronAPI.window.isMaximized();
      if (result.success && result.isMaximized !== undefined) {
        setIsMaximized(result.isMaximized);
      }
    };
    checkMaximized();
  }, []);

  const handleMinimize = () => {
    window.electronAPI.window.minimize();
  };

  const handleMaximize = async () => {
    await window.electronAPI.window.maximize();
    const result = await window.electronAPI.window.isMaximized();
    if (result.success && result.isMaximized !== undefined) {
      setIsMaximized(result.isMaximized);
    }
  };

  const handleClose = () => {
    window.electronAPI.window.close();
  };

  const getTitle = () => {
    if (activeFilePath) {
      const file = openFiles.find((f) => f.path === activeFilePath);
      if (file) {
        return `${file.isModified ? "● " : ""}${file.name} - Markdown Desktop`;
      }
    }
    if (rootPath) {
      const folderName =
        rootPath.split("/").pop() || rootPath.split("\\").pop();
      return `${folderName} - Markdown Desktop`;
    }
    return "Markdown Desktop";
  };

  return (
    <div className="titlebar draggable">
      <div className="titlebar-left no-drag">
        {!isMac && (
          <div className="app-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.56 18H3.44C2.65 18 2 17.37 2 16.59V7.41C2 6.63 2.65 6 3.44 6H20.56C21.35 6 22 6.63 22 7.41V16.59C22 17.37 21.35 18 20.56 18M6.81 15.19V11.53L8.73 13.88L10.65 11.53V15.19H12.58V8.81H10.65L8.73 11.16L6.81 8.81H4.89V15.19H6.81M19.69 12H17.77V8.81H15.85V12H13.92L16.81 15.28L19.69 12Z" />
            </svg>
          </div>
        )}
      </div>

      <div className="titlebar-center">
        <span className="titlebar-title">{getTitle()}</span>
      </div>

      <div className="titlebar-right no-drag">
        <Tooltip
          title={settings.theme === "light" ? "切换暗色主题" : "切换亮色主题"}
        >
          <button className="titlebar-btn theme-btn" onClick={toggleTheme}>
            {settings.theme === "light" ? <MoonOutlined /> : <SunOutlined />}
          </button>
        </Tooltip>

        {!isMac && (
          <>
            <button className="titlebar-btn" onClick={handleMinimize}>
              <MinusOutlined />
            </button>

            <button className="titlebar-btn" onClick={handleMaximize}>
              {isMaximized ? <BlockOutlined /> : <BorderOutlined />}
            </button>

            <button className="titlebar-btn close-btn" onClick={handleClose}>
              <CloseOutlined />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TitleBar;

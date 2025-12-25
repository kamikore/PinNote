import { app, shell, BrowserWindow, ipcMain, Notification, Tray, Menu, nativeImage } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { Database } from './database'
import { WindowManager } from './window-manager'

// 全局实例
let database: Database
let windowManager: WindowManager
let tray: Tray | null = null

/**
 * 创建系统托盘
 */
function createTray(): void {
  // 创建托盘图标
  const trayIcon = nativeImage.createFromPath(icon)
  tray = new Tray(trayIcon)

  // 设置托盘提示
  tray.setToolTip('PinNote')

  // 创建右键菜单
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        const mainWindow = windowManager.getWindow()
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        }
      }
    },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)

  // 点击托盘图标显示/隐藏窗口
  tray.on('click', () => {
    const mainWindow = windowManager.getWindow()
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
}

/**
 * 创建主窗口
 */
function createWindow(): void {
  windowManager.createWindow()
  const mainWindow = windowManager.getWindow()

  if (mainWindow) {
    mainWindow.on('ready-to-show', () => {
      mainWindow.show()
    })

    mainWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url)
      return { action: 'deny' }
    })

    // 监听窗口最小化事件
    mainWindow.on('minimize', (event) => {
      // 在 Windows 和 Linux 上，最小化时隐藏窗口并显示托盘图标
      if (process.platform !== 'darwin') {
        event.preventDefault()
        mainWindow.hide()
      }
    })

    // 监听窗口关闭事件（Windows/Linux 上不真正关闭，而是隐藏）
    mainWindow.on('close', (event) => {
      if (process.platform !== 'darwin') {
        // 在 Windows 和 Linux 上，关闭窗口时隐藏而不是真正关闭
        if (!appIsQuiting) {
          event.preventDefault()
          mainWindow.hide()
        }
      }
    })

    // 监听窗口显示事件，确保托盘图标存在
    mainWindow.on('show', () => {
      if (!tray) {
        createTray()
      }
    })
  }
}

/**
 * 注册 IPC 处理程序
 */
function registerIpcHandlers(): void {
  // 事项操作
  ipcMain.handle('items:get-all', () => {
    return database.getAllItems()
  })

  ipcMain.handle('items:get-by-id', (_event, id: string) => {
    return database.getItemById(id)
  })

  ipcMain.handle('items:create', (_event, item: any) => {
    return database.createItem(item)
  })

  ipcMain.handle('items:update', (_event, id: string, updates: any) => {
    return database.updateItem(id, updates)
  })

  ipcMain.handle('items:delete', (_event, id: string) => {
    return database.deleteItem(id)
  })

  ipcMain.handle('items:delete-multiple', (_event, ids: string[]) => {
    return database.deleteItems(ids)
  })

  // 标签操作
  ipcMain.handle('tags:get-all', () => {
    return database.getAllTags()
  })

  ipcMain.handle('tags:create', (_event, tag: any) => {
    return database.createTag(tag)
  })

  ipcMain.handle('tags:delete', (_event, id: string) => {
    return database.deleteTag(id)
  })

  // 设置操作
  ipcMain.handle('settings:get', () => {
    return database.getSettings()
  })

  ipcMain.handle('settings:update', (_event, updates: any) => {
    return database.updateSettings(updates)
  })

  // 数据导入导出
  ipcMain.handle('data:export', () => {
    return database.exportData()
  })

  ipcMain.handle('data:import', (_event, data: any) => {
    database.importData(data)
    return true
  })
}

/**
 * 初始化提醒系统
 */
function initReminderSystem(): void {
  // 每分钟检查一次提醒
  setInterval(() => {
    const items = database.getAllItems()
    const settings = database.getSettings()

    if (!settings.reminder.enabled) {
      return
    }

    const now = Date.now()

    items.forEach((item) => {
      // 检查待办事项的截止日期提醒
      if (item.type === 'todo' && item.dueDate && !item.completed) {
        const timeUntilDue = item.dueDate - now
        settings.reminder.advanceMinutes.forEach((advanceMin) => {
          const advanceMs = advanceMin * 60 * 1000
          if (timeUntilDue > 0 && timeUntilDue <= advanceMs && timeUntilDue > advanceMs - 60000) {
            showNotification(item.title, `待办事项即将到期：${item.description || ''}`)
          }
        })
      }

      // 检查日历活动的开始时间提醒
      if (item.type === 'calendar' && item.startTime) {
        const timeUntilStart = item.startTime - now
        settings.reminder.advanceMinutes.forEach((advanceMin) => {
          const advanceMs = advanceMin * 60 * 1000
          if (timeUntilStart > 0 && timeUntilStart <= advanceMs && timeUntilStart > advanceMs - 60000) {
            showNotification(item.title, `日历活动即将开始：${item.description || ''}`)
          }
        })
      }

      // 检查闹钟
      if (item.type === 'alarm' && item.reminderTime) {
        const timeUntilAlarm = item.reminderTime - now
        if (timeUntilAlarm > 0 && timeUntilAlarm <= 60000) {
          showNotification(item.title, item.description || '闹钟提醒')
        }
      }
    })
  }, 60000) // 每分钟检查一次
}

/**
 * 显示系统通知
 */
function showNotification(title: string, body: string): void {
  if (Notification.isSupported()) {
    new Notification({
      title,
      body,
      icon: icon
    }).show()
  }
}

// 应用退出标志
let appIsQuiting = false

// 应用初始化
app.whenReady().then(() => {
  // 设置应用用户模型 ID
  electronApp.setAppUserModelId('com.pinnote')

  // 初始化数据库和窗口管理器
  database = new Database()
  windowManager = new WindowManager(database)

  // 注册 IPC 处理程序
  registerIpcHandlers()

  // 初始化提醒系统
  initReminderSystem()

  // 默认在开发模式下按 F12 打开 DevTools，生产模式下忽略 CommandOrControl + R
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 创建系统托盘
  createTray()

  // 创建窗口
  createWindow()

  // macOS 特定：当点击 dock 图标时重新创建窗口
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      const mainWindow = windowManager.getWindow()
      if (mainWindow) {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
})

// 监听应用退出前事件
app.on('before-quit', () => {
  appIsQuiting = true
})

// 所有窗口关闭时退出应用（macOS 除外）
app.on('window-all-closed', () => {
  // 在 Windows 和 Linux 上，如果用户点击了退出按钮，则真正退出
  // 否则只是隐藏窗口，不退出应用
  if (process.platform !== 'darwin' && appIsQuiting) {
    app.quit()
  }
})


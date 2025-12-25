import { BrowserWindow, screen, ipcMain } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { Database } from './database'

/**
 * 窗口管理器
 */
export class WindowManager {
  private mainWindow: BrowserWindow | null = null
  private database: Database
  private isDocked = false // 是否已停靠在边界
  private dockPosition: 'top' | 'bottom' | 'left' | 'right' | null = null

  constructor(database: Database) {
    this.database = database
  }

  /**
   * 创建主窗口
   */
  createWindow(): BrowserWindow {
    const settings = this.database.getSettings()
    const { window: windowSettings } = settings

    // 获取主显示器信息
    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize

    // 计算窗口初始位置（居中或使用保存的位置）
    const x = windowSettings.x ?? Math.floor((screenWidth - windowSettings.width) / 2)
    const y = windowSettings.y ?? Math.floor((screenHeight - windowSettings.height) / 2)

    this.mainWindow = new BrowserWindow({
      width: windowSettings.width,
      height: windowSettings.height,
      x,
      y,
      frame: false, // 无边框
      transparent: true, // 透明背景（用于圆角效果）
      alwaysOnTop: windowSettings.alwaysOnTop,
      resizable: true,
      minimizable: false,
      maximizable: false,
      skipTaskbar: true, // 不在任务栏显示
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        sandbox: false,
        nodeIntegration: false,
        contextIsolation: true
      }
    })

    // 设置窗口透明度
    this.mainWindow.setOpacity(windowSettings.opacity)

    // 加载页面
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      this.mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }

    // 监听窗口移动
    let moveTimer: NodeJS.Timeout | null = null
    this.mainWindow.on('moved', () => {
      if (this.mainWindow && !this.isDocked) {
        // 确保窗口不会完全移出屏幕
        this.constrainWindowToScreen()
        this.saveWindowPosition()
        // 延迟检查边界，避免频繁触发
        if (moveTimer) {
          clearTimeout(moveTimer)
        }
        moveTimer = setTimeout(() => {
          this.checkAndNotifyBoundary()
        }, 100)
      }
    })

    // 监听窗口大小变化
    this.mainWindow.on('resized', () => {
      if (this.mainWindow && !this.isDocked) {
        // 确保调整大小后窗口不会完全移出屏幕
        this.constrainWindowToScreen()
        this.saveWindowSize()
      }
    })

    // 监听窗口关闭
    this.mainWindow.on('closed', () => {
      this.mainWindow = null
      if (moveTimer) {
        clearTimeout(moveTimer)
      }
    })

    // 注册 IPC 处理程序
    this.registerIpcHandlers()

    return this.mainWindow
  }

  /**
   * 获取主窗口
   */
  getWindow(): BrowserWindow | null {
    return this.mainWindow
  }

  /**
   * 保存窗口位置
   */
  private saveWindowPosition(): void {
    if (!this.mainWindow) return

    const [x, y] = this.mainWindow.getPosition()
    const settings = this.database.getSettings()
    this.database.updateSettings({
      window: {
        ...settings.window,
        x,
        y
      }
    })
  }

  /**
   * 保存窗口大小
   */
  private saveWindowSize(): void {
    if (!this.mainWindow) return

    const [width, height] = this.mainWindow.getSize()
    const settings = this.database.getSettings()
    this.database.updateSettings({
      window: {
        ...settings.window,
        width,
        height
      }
    })
  }

  /**
   * 检测窗口是否靠近边界
   */
  checkBoundaryProximity(): { near: boolean; position: 'top' | 'bottom' | 'left' | 'right' | null } {
    if (!this.mainWindow) {
      return { near: false, position: null }
    }

    const [x, y] = this.mainWindow.getPosition()
    const [width, height] = this.mainWindow.getSize()
    const primaryDisplay = screen.getPrimaryDisplay()
    const { x: screenX, y: screenY, width: screenWidth, height: screenHeight } =
      primaryDisplay.workArea

    const threshold = 50 // 边界检测阈值（像素）

    // 检测上边界
    if (y - screenY < threshold) {
      return { near: true, position: 'top' }
    }

    // 检测下边界
    if (screenY + screenHeight - (y + height) < threshold) {
      return { near: true, position: 'bottom' }
    }

    // 检测左边界
    if (x - screenX < threshold) {
      return { near: true, position: 'left' }
    }

    // 检测右边界
    if (screenX + screenWidth - (x + width) < threshold) {
      return { near: true, position: 'right' }
    }

    return { near: false, position: null }
  }

  /**
   * 将窗口停靠到边界
   */
  dockWindow(position: 'top' | 'bottom' | 'left' | 'right'): void {
    if (!this.mainWindow) return

    const primaryDisplay = screen.getPrimaryDisplay()
    const { x: screenX, y: screenY, width: screenWidth, height: screenHeight } =
      primaryDisplay.workArea

    this.isDocked = true
    this.dockPosition = position

    // 根据位置设置窗口大小和位置
    switch (position) {
      case 'top':
        this.mainWindow.setBounds({
          x: screenX + screenWidth / 2 - 20,
          y: screenY,
          width: 40,
          height: 40
        })
        break
      case 'bottom':
        this.mainWindow.setBounds({
          x: screenX + screenWidth / 2 - 20,
          y: screenY + screenHeight - 40,
          width: 40,
          height: 40
        })
        break
      case 'left':
        this.mainWindow.setBounds({
          x: screenX,
          y: screenY + screenHeight / 2 - 20,
          width: 40,
          height: 40
        })
        break
      case 'right':
        this.mainWindow.setBounds({
          x: screenX + screenWidth - 40,
          y: screenY + screenHeight / 2 - 20,
          width: 40,
          height: 40
        })
        break
    }

    // 通知渲染进程窗口已停靠
    this.mainWindow.webContents.send('window-docked', position)
  }

  /**
   * 展开窗口
   */
  undockWindow(): void {
    if (!this.mainWindow) return

    const settings = this.database.getSettings()
    const { window: windowSettings } = settings

    this.isDocked = false
    this.dockPosition = null

    // 恢复窗口大小和位置
    this.mainWindow.setBounds({
      x: windowSettings.x ?? 100,
      y: windowSettings.y ?? 100,
      width: windowSettings.width,
      height: windowSettings.height
    })

    // 通知渲染进程窗口已展开
    this.mainWindow.webContents.send('window-undocked')
  }

  /**
   * 检查并通知边界状态
   */
  private checkAndNotifyBoundary(): void {
    if (!this.mainWindow) return

    const boundary = this.checkBoundaryProximity()
    this.mainWindow.webContents.send('window-boundary-check', boundary)
  }

  /**
   * 限制窗口在屏幕范围内，确保窗口至少有一部分可见
   */
  private constrainWindowToScreen(): void {
    if (!this.mainWindow) return

    const [x, y] = this.mainWindow.getPosition()
    const [width, height] = this.mainWindow.getSize()

    // 获取所有显示器
    const displays = screen.getAllDisplays()
    
    // 查找窗口所在的显示器（窗口与显示器有重叠）
    let targetDisplay = displays[0] // 默认使用第一个显示器
    let isVisible = false

    for (const display of displays) {
      const { x: screenX, y: screenY, width: screenWidth, height: screenHeight } = display.workArea
      
      // 检查窗口是否与显示器工作区域有重叠
      const windowRight = x + width
      const windowBottom = y + height
      const screenRight = screenX + screenWidth
      const screenBottom = screenY + screenHeight

      // 窗口与屏幕有重叠的条件
      if (
        windowRight > screenX &&
        x < screenRight &&
        windowBottom > screenY &&
        y < screenBottom
      ) {
        isVisible = true
        targetDisplay = display
        break
      }
    }

    // 如果窗口完全移出所有显示器，使用最近的显示器（默认第一个）
    const { x: screenX, y: screenY, width: screenWidth, height: screenHeight } =
      targetDisplay.workArea

    let newX = x
    let newY = y
    let needsUpdate = false

    // 修正水平位置
    // 如果窗口完全在屏幕左侧
    if (x + width <= screenX) {
      newX = screenX
      needsUpdate = true
    }
    // 如果窗口完全在屏幕右侧
    else if (x >= screenX + screenWidth) {
      newX = screenX + screenWidth - width
      needsUpdate = true
    }
    // 如果窗口部分超出，确保至少有一部分可见
    else {
      // 确保窗口左边缘不会完全移出左边界
      if (x < screenX) {
        newX = screenX
        needsUpdate = true
      }
      // 确保窗口右边缘不会完全移出右边界
      if (x + width > screenX + screenWidth) {
        newX = screenX + screenWidth - width
        needsUpdate = true
      }
    }

    // 修正垂直位置
    // 如果窗口完全在屏幕上侧
    if (y + height <= screenY) {
      newY = screenY
      needsUpdate = true
    }
    // 如果窗口完全在屏幕下侧
    else if (y >= screenY + screenHeight) {
      newY = screenY + screenHeight - height
      needsUpdate = true
    }
    // 如果窗口部分超出，确保至少有一部分可见
    else {
      // 确保窗口上边缘不会完全移出上边界
      if (y < screenY) {
        newY = screenY
        needsUpdate = true
      }
      // 确保窗口下边缘不会完全移出下边界
      if (y + height > screenY + screenHeight) {
        newY = screenY + screenHeight - height
        needsUpdate = true
      }
    }

    // 如果需要更新位置
    if (needsUpdate) {
      this.mainWindow.setPosition(newX, newY)
    }
  }

  /**
   * 注册 IPC 处理程序
   */
  private registerIpcHandlers(): void {
    // 窗口操作
    ipcMain.handle('window-minimize', () => {
      if (this.mainWindow) {
        // 隐藏窗口而不是最小化，配合系统托盘使用
        this.mainWindow.hide()
      }
    })

    ipcMain.handle('window-close', () => {
      if (this.mainWindow) {
        this.mainWindow.close()
      }
    })

    ipcMain.handle('window-check-boundary', () => {
      return this.checkBoundaryProximity()
    })

    ipcMain.handle('window-dock', (_event, position: 'top' | 'bottom' | 'left' | 'right') => {
      this.dockWindow(position)
    })

    ipcMain.handle('window-undock', () => {
      this.undockWindow()
    })

    ipcMain.handle('window-get-state', () => {
      return {
        isDocked: this.isDocked,
        dockPosition: this.dockPosition
      }
    })

    ipcMain.handle('window-start-resize', (_event, edge: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right') => {
      if (this.mainWindow && !this.isDocked) {
        // 使用 Electron 的内置方法开始调整窗口大小
        // startResize 方法接受边缘参数，格式为驼峰命名
        try {
          // 将连字符格式转换为驼峰格式
          const electronEdge = edge.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) as
            | 'top'
            | 'bottom'
            | 'left'
            | 'right'
            | 'topLeft'
            | 'topRight'
            | 'bottomLeft'
            | 'bottomRight'
          this.mainWindow.startResize(electronEdge)
        } catch (error) {
          console.error('调整窗口大小失败:', error)
        }
      }
    })

    // 监听鼠标释放（通过 IPC 从渲染进程触发）
    ipcMain.on('window-mouse-up', () => {
      if (this.mainWindow && !this.isDocked) {
        const boundary = this.checkBoundaryProximity()
        if (boundary.near && boundary.position) {
          // 自动停靠到边界
          setTimeout(() => {
            if (this.mainWindow && !this.isDocked) {
              const currentBoundary = this.checkBoundaryProximity()
              if (currentBoundary.near && currentBoundary.position) {
                this.dockWindow(currentBoundary.position)
              }
            }
          }, 200)
        }
      }
    })
  }
}


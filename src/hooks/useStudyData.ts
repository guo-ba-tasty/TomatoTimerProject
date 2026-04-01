import { useState, useEffect, useCallback } from "react"

/* ==========================================
 * useLocalStorage - 本地存储钩子
 * 用途：将数据自动保存到浏览器的 LocalStorage 中
 * 这样关闭页面后数据不会丢失
 * ========================================== */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // 初始化时，先尝试从 LocalStorage 读取已有数据
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      // 如果有数据就用已有数据，没有就用初始值
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  // 每次数据变化时，自动保存到 LocalStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch {
      // 存储失败时静默处理（比如存储空间满了）
    }
  }, [key, storedValue])

  return [storedValue, setStoredValue] as const
}

/* ==========================================
 * 任务（Task）的数据结构定义
 * ========================================== */
export interface Task {
  id: string          // 任务的唯一标识
  text: string        // 任务内容
  completed: boolean  // 是否已完成
  createdAt: string   // 创建时间
}

/* ==========================================
 * 学习记录（StudyRecord）的数据结构定义
 * ========================================== */
export interface StudyRecord {
  date: string        // 日期，格式如 "2026-03-31"
  minutes: number     // 该日学习的总分钟数
}

/* ==========================================
 * useStudyData - 学习数据管理钩子
 * 管理任务列表和学习时间记录
 * ========================================== */
export function useStudyData() {
  // 任务列表，保存在 LocalStorage 中
  const [tasks, setTasks] = useLocalStorage<Task[]>("study-tasks", [])
  // 学习记录，按日期保存每天的学习时间
  const [records, setRecords] = useLocalStorage<StudyRecord[]>("study-records", [])

  // 获取今天的日期字符串
  const getTodayKey = useCallback(() => {
    return new Date().toISOString().split("T")[0]
  }, [])

  // 添加新任务
  const addTask = useCallback((text: string) => {
    const newTask: Task = {
      id: Date.now().toString(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    setTasks((prev) => [newTask, ...prev])
  }, [setTasks])

  // 删除任务
  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [setTasks])

  // 切换任务的完成状态
  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }, [setTasks])

  // 记录学习时间（每次完成一个番茄钟时调用）
  const addStudyTime = useCallback((minutes: number) => {
    const today = getTodayKey()
    setRecords((prev) => {
      const existing = prev.find((r) => r.date === today)
      if (existing) {
        // 今天已有记录，累加时间
        return prev.map((r) =>
          r.date === today ? { ...r, minutes: r.minutes + minutes } : r
        )
      }
      // 今天还没有记录，新建一条
      return [...prev, { date: today, minutes }]
    })
  }, [getTodayKey, setRecords])

  // 计算今日学习时间
  const todayMinutes = records.find((r) => r.date === getTodayKey())?.minutes ?? 0

  // 计算累计学习时间
  const totalMinutes = records.reduce((sum, r) => sum + r.minutes, 0)

  return {
    tasks,
    addTask,
    deleteTask,
    toggleTask,
    addStudyTime,
    todayMinutes,
    totalMinutes,
  }
}

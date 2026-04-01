import { useState, useEffect, useCallback, useRef } from "react"
import { Play, Pause, RotateCcw, Coffee } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

/* ==========================================
 * 番茄钟计时器组件
 * 功能：25分钟学习倒计时 + 5分钟休息倒计时
 * ========================================== */

// 学习时长（秒）= 25分钟
const WORK_SECONDS = 25 * 60
// 休息时长（秒）= 5分钟
const BREAK_SECONDS = 5 * 60

// 计时器的两种模式
type TimerMode = "work" | "break"

interface PomodoroTimerProps {
  onWorkComplete: () => void // 完成一个番茄钟时的回调函数
}

export default function PomodoroTimer({ onWorkComplete }: PomodoroTimerProps) {
  // 当前模式：学习 or 休息
  const [mode, setMode] = useState<TimerMode>("work")
  // 剩余秒数
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS)
  // 是否正在计时
  const [isRunning, setIsRunning] = useState(false)
  // 用 ref 保存定时器 ID，方便清除
  const intervalRef = useRef<number | null>(null)

  // 获取当前模式的总秒数
  const totalSeconds = mode === "work" ? WORK_SECONDS : BREAK_SECONDS

  // 计算进度百分比（0 到 1）
  const progress = 1 - secondsLeft / totalSeconds

  // 将秒数格式化为 "分:秒" 的显示格式
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }

  // 核心计时逻辑：每秒减少一秒
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // 时间到了，停止计时
            setIsRunning(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    // 清除定时器（组件卸载或 isRunning 变化时）
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  // 当倒计时归零时，触发提醒
  useEffect(() => {
    if (secondsLeft === 0 && !isRunning) {
      if (mode === "work") {
        // 学习结束，通知父组件记录时间
        onWorkComplete()
        // 弹窗提醒
        showNotification("学习时间结束！", "休息一下吧，你做得很棒！")
        // 自动切换到休息模式
        setMode("break")
        setSecondsLeft(BREAK_SECONDS)
      } else {
        // 休息结束
        showNotification("休息结束！", "开始新一轮学习吧！")
        // 切换回学习模式
        setMode("work")
        setSecondsLeft(WORK_SECONDS)
      }
    }
  }, [secondsLeft, isRunning, mode, onWorkComplete])

  // 显示通知提醒
  const showNotification = (title: string, body: string) => {
    // 尝试使用浏览器通知 API
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body })
    }
    // 同时使用 alert 弹窗作为后备方案
    alert(`${title}\n${body}`)
  }

  // 开始 / 暂停
  const toggleTimer = useCallback(() => {
    if (!isRunning && secondsLeft === 0) return
    // 首次使用时请求通知权限
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
    setIsRunning((prev) => !prev)
  }, [isRunning, secondsLeft])

  // 重置计时器
  const resetTimer = useCallback(() => {
    setIsRunning(false)
    setSecondsLeft(mode === "work" ? WORK_SECONDS : BREAK_SECONDS)
  }, [mode])

  // 手动切换模式
  const switchMode = useCallback((newMode: TimerMode) => {
    setIsRunning(false)
    setMode(newMode)
    setSecondsLeft(newMode === "work" ? WORK_SECONDS : BREAK_SECONDS)
  }, [])

  // SVG 圆环的参数
  const radius = 110
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <Card className="card-hover animate-fade-in overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          {mode === "work" ? (
            <>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                <span className="h-2 w-2 rounded-full bg-primary" />
              </span>
              专注学习
            </>
          ) : (
            <>
              <Coffee className="h-5 w-5 text-accent" />
              休息时间
            </>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-6">
        {/* 模式切换标签 */}
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          <button
            onClick={() => switchMode("work")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              mode === "work"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            学习 25分钟
          </button>
          <button
            onClick={() => switchMode("break")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              mode === "break"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            休息 5分钟
          </button>
        </div>

        {/* 圆形计时器 */}
        <div className="relative flex items-center justify-center">
          <svg width="260" height="260" viewBox="0 0 260 260">
            {/* 底部轨道圆环 */}
            <circle
              className="timer-circle-track"
              cx="130"
              cy="130"
              r={radius}
              strokeWidth="8"
            />
            {/* 进度圆环 */}
            <circle
              className="timer-circle timer-circle-progress"
              cx="130"
              cy="130"
              r={radius}
              strokeWidth="8"
              stroke={
                mode === "work"
                  ? "hsl(var(--timer-work))"
                  : "hsl(var(--timer-break))"
              }
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          {/* 中间的时间数字 */}
          <div className="absolute flex flex-col items-center">
            <span className="stat-number text-5xl font-bold tracking-tight text-foreground">
              {formatTime(secondsLeft)}
            </span>
            <span className="mt-1 text-sm text-muted-foreground">
              {mode === "work" ? "保持专注" : "放松一下"}
            </span>
          </div>
          {/* 运行中的脉冲动画 */}
          {isRunning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="animate-pulse-ring rounded-full"
                style={{
                  width: 240,
                  height: 240,
                  border: `2px solid ${
                    mode === "work"
                      ? "hsl(var(--timer-work) / 0.2)"
                      : "hsl(var(--timer-break) / 0.2)"
                  }`,
                }}
              />
            </div>
          )}
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={resetTimer}
            aria-label="重置计时器"
            className="h-11 w-11 rounded-full"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          <button
            onClick={toggleTimer}
            className={`flex h-14 w-14 items-center justify-center rounded-full text-primary-foreground ${
              mode === "work" ? "btn-gradient-primary" : "btn-gradient-accent"
            }`}
            aria-label={isRunning ? "暂停" : "开始"}
          >
            {isRunning ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="ml-0.5 h-6 w-6" />
            )}
          </button>

          {/* 占位，保持布局对称 */}
          <div className="h-11 w-11" />
        </div>
      </CardContent>
    </Card>
  )
}

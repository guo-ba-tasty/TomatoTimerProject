import { Clock, CalendarDays, TrendingUp, Target } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

/* ==========================================
 * 学习统计组件
 * 功能：显示今日学习时间和累计学习时间
 * ========================================== */

interface StudyStatsProps {
  todayMinutes: number  // 今日学习分钟数
  totalMinutes: number  // 累计学习分钟数
  taskCount: number     // 总任务数
  completedCount: number // 已完成任务数
}

// 格式化时间：将分钟数转换为 "X小时Y分钟" 的格式
function formatDuration(minutes: number): { value: string; unit: string } {
  if (minutes < 60) {
    return { value: minutes.toString(), unit: "分钟" }
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (mins === 0) {
    return { value: hours.toString(), unit: "小时" }
  }
  return { value: `${hours}h ${mins}m`, unit: "" }
}

export default function StudyStats({
  todayMinutes,
  totalMinutes,
  taskCount,
  completedCount,
}: StudyStatsProps) {
  const todayFormatted = formatDuration(todayMinutes)
  const totalFormatted = formatDuration(totalMinutes)
  // 计算完成一个番茄钟的数量
  const pomodoroCount = Math.floor(totalMinutes / 25)

  return (
    <Card className="card-hover animate-fade-in">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="h-5 w-5 text-primary" />
          学习统计
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 今日学习时间 - 大号展示 */}
        <div className="rounded-xl bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            今日学习时间
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="stat-number animate-count-up text-3xl font-bold text-primary">
              {todayFormatted.value}
            </span>
            {todayFormatted.unit && (
              <span className="text-sm text-muted-foreground">
                {todayFormatted.unit}
              </span>
            )}
          </div>
        </div>

        {/* 三个小统计卡片 */}
        <div className="grid grid-cols-1 gap-3">
          {/* 累计学习时间 */}
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <CalendarDays className="h-4 w-4 text-secondary-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">累计学习</p>
              <p className="stat-number text-sm font-semibold">
                {totalFormatted.value}
                {totalFormatted.unit && (
                  <span className="ml-0.5 font-normal text-muted-foreground">
                    {totalFormatted.unit}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 番茄钟完成数 */}
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <Target className="h-4 w-4 text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">完成番茄钟</p>
              <p className="stat-number text-sm font-semibold">
                {pomodoroCount}
                <span className="ml-0.5 font-normal text-muted-foreground">个</span>
              </p>
            </div>
          </div>

          {/* 任务完成进度 */}
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success/10">
              <TrendingUp className="h-4 w-4 text-success" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">任务完成</p>
              <p className="stat-number text-sm font-semibold">
                {completedCount}
                <span className="mx-0.5 font-normal text-muted-foreground">/</span>
                {taskCount}
                <span className="ml-0.5 font-normal text-muted-foreground">个</span>
              </p>
            </div>
            {/* 进度条 */}
            {taskCount > 0 && (
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-success transition-all"
                  style={{
                    width: `${(completedCount / taskCount) * 100}%`,
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

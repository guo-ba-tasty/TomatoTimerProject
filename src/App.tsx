import { useCallback } from "react"
import { BookOpen } from "lucide-react"
import PomodoroTimer from "@/components/PomodoroTimer"
import TaskList from "@/components/TaskList"
import StudyStats from "@/components/StudyStats"
import { useStudyData } from "@/hooks/useStudyData"

/* ==========================================
 * App 主组件 - 页面整体布局
 *
 * 页面结构：
 * ┌─────────────────────────────────────────┐
 * │              头部标题区域                  │
 * ├────────────┬────────────┬───────────────┤
 * │  番茄钟     │  任务列表    │  学习统计      │
 * │  计时器     │            │              │
 * └────────────┴────────────┴───────────────┘
 * ========================================== */

function App() {
  // 使用自定义 Hook 管理所有学习数据
  const {
    tasks,
    addTask,
    deleteTask,
    toggleTask,
    addStudyTime,
    todayMinutes,
    totalMinutes,
  } = useStudyData()

  // 完成一个番茄钟时，记录 25 分钟学习时间
  const handleWorkComplete = useCallback(() => {
    addStudyTime(25)
  }, [addStudyTime])

  // 统计已完成任务数
  const completedCount = tasks.filter((t) => t.completed).length

  return (
    <div className="min-h-screen pb-12">
      {/* 顶部横幅区域 */}
      <header className="relative overflow-hidden border-b bg-card">
        {/* 装饰背景图 */}
        <div className="absolute inset-0 opacity-10">
          <img
            src="/images/study-hero.png"
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="relative mx-auto flex max-w-6xl items-center gap-4 px-4 py-6 sm:px-6 sm:py-8">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              学习时间管理工具
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              使用番茄工作法，高效管理你的学习时间
            </p>
          </div>
        </div>
      </header>

      {/* 主内容区域：三栏布局 */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 左栏：番茄钟计时器 */}
          <div className="lg:col-span-1">
            <PomodoroTimer onWorkComplete={handleWorkComplete} />
          </div>

          {/* 中栏：任务列表 */}
          <div className="lg:col-span-1">
            <TaskList
              tasks={tasks}
              onAdd={addTask}
              onDelete={deleteTask}
              onToggle={toggleTask}
            />
          </div>

          {/* 右栏：学习统计 */}
          <div className="lg:col-span-1">
            <StudyStats
              todayMinutes={todayMinutes}
              totalMinutes={totalMinutes}
              taskCount={tasks.length}
              completedCount={completedCount}
            />
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <footer className="mt-auto border-t bg-card/50">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-muted-foreground">
          数据保存在浏览器本地，关闭页面不会丢失
        </div>
      </footer>
    </div>
  )
}

export default App

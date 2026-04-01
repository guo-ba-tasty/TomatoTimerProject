import { useState } from "react"
import { Plus, Trash2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Task } from "@/hooks/useStudyData"

/* ==========================================
 * 任务管理组件
 * 功能：添加、删除、标记完成学习任务
 * ========================================== */

interface TaskListProps {
  tasks: Task[]                    // 任务列表数据
  onAdd: (text: string) => void    // 添加任务的回调
  onDelete: (id: string) => void   // 删除任务的回调
  onToggle: (id: string) => void   // 切换完成状态的回调
}

export default function TaskList({ tasks, onAdd, onDelete, onToggle }: TaskListProps) {
  // 输入框中的文字
  const [inputValue, setInputValue] = useState("")

  // 提交新任务
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault() // 阻止表单默认刷新行为
    const trimmed = inputValue.trim()
    if (!trimmed) return // 不允许空任务
    onAdd(trimmed)
    setInputValue("") // 清空输入框
  }

  // 统计完成和未完成的任务数
  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = tasks.length - completedCount

  return (
    <Card className="card-hover animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">学习任务</CardTitle>
          <div className="flex gap-2 text-xs text-muted-foreground">
            <span>{pendingCount} 待完成</span>
            <span>·</span>
            <span>{completedCount} 已完成</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 添加任务的表单 */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="输入学习任务..."
            className="flex-1 rounded-lg border bg-secondary/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
            maxLength={100}
          />
          <Button type="submit" size="sm" className="shrink-0 gap-1">
            <Plus className="h-4 w-4" />
            添加
          </Button>
        </form>

        {/* 任务列表 */}
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
              <div className="rounded-full bg-secondary p-3">
                <Plus className="h-5 w-5" />
              </div>
              <p className="text-sm">还没有任务，添加一个吧</p>
            </div>
          ) : (
            tasks.map((task, index) => (
              <div
                key={task.id}
                className="group flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5 transition-all hover:shadow-sm"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* 完成按钮：圆形复选框 */}
                <button
                  onClick={() => onToggle(task.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                    task.completed
                      ? "border-primary bg-primary"
                      : "border-border hover:border-primary"
                  }`}
                  aria-label={task.completed ? "标记为未完成" : "标记为完成"}
                >
                  {task.completed && (
                    <Check className="h-3 w-3 animate-check-mark text-primary-foreground" />
                  )}
                </button>

                {/* 任务文字 */}
                <span
                  className={`flex-1 text-sm transition-all ${
                    task.completed ? "task-completed" : ""
                  }`}
                >
                  {task.text}
                </span>

                {/* 删除按钮 */}
                <button
                  onClick={() => onDelete(task.id)}
                  className="shrink-0 rounded-md p-1 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  aria-label="删除任务"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

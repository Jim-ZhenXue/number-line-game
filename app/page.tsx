"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, RotateCcw } from "lucide-react"

export default function NumberLineGame() {
  // 基础数据：M = -6, N = 12
  const M = -6
  const N = 12

  // 从题目条件求解 AB 和 CD
  // AD - AC = 3, AB = CD - 1
  // 设 AB = x, CD = x + 1
  // AD - AC = (AC + CD) - AC = CD = x + 1 = 3
  // 所以 x + 1 = 3, x = 2
  const AB = 2
  const CD = 3

  const [time, setTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [manualSpeed, setManualSpeed] = useState(1)
  const [isPausing, setIsPausing] = useState(false)
  const pauseTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const getPositionA = (t: number) => {
    return M + 2 * t
  }

  const getPositionC = (t: number) => {
    const distance = N - M // 18
    const period = distance / 2 // 周期 = 距离 / (速度/2) = 18 / 2 = 9秒
    const phase = (4 * t) % (2 * distance)

    if (phase <= distance) {
      return N - phase
    } else {
      return M + (phase - distance)
    }
  }

  const posA = getPositionA(time)
  const posB = posA + AB
  const posC = getPositionC(time)
  const posD = posC + CD

  // 计算重叠长度
  const getOverlap = () => {
    const leftAB = Math.min(posA, posB)
    const rightAB = Math.max(posA, posB)
    const leftCD = Math.min(posC, posD)
    const rightCD = Math.max(posC, posD)

    const overlapStart = Math.max(leftAB, leftCD)
    const overlapEnd = Math.min(rightAB, rightCD)

    return Math.max(0, overlapEnd - overlapStart)
  }

  const overlap = getOverlap()

  useEffect(() => {
    const overlapRounded = Math.round(overlap * 100) / 100
    if (overlapRounded === 1.0 && isPlaying && !isPausing) {
      setIsPausing(true)
      setIsPlaying(false)

      pauseTimeoutRef.current = setTimeout(() => {
        setIsPlaying(true)
        setIsPausing(false)
      }, 3000)
    }
  }, [overlap, isPlaying, isPausing])

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) {
        clearTimeout(pauseTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (overlap > 0 && overlap < 3) {
      setSpeed(0.03)
    } else {
      setSpeed(manualSpeed)
    }
  }, [overlap, manualSpeed])

  // 动画循环
  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setTime((t) => t + 0.05 * speed)
    }, 50)

    return () => clearInterval(interval)
  }, [isPlaying, speed])

  const toScreenX = (x: number) => {
    const scale = 20
    const offset = 400
    return offset + x * scale
  }

  const checkCondition1 = () => {
    // 当点A到达原点左侧且距离为2时
    return Math.abs(posA - -2) < 0.1
  }

  const checkCondition2 = () => {
    // 当重叠长度为1时
    return Math.abs(overlap - 1) < 0.1
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* 标题 */}
        <div className="text-center space-y-2">
          <h1 className="font-bold text-4xl text-indigo-900">数轴动点游戏</h1>
          <p className="text-lg text-indigo-600">探索线段在数轴上的运动规律</p>
        </div>

        {/* 题目信息 */}
        <Card className="p-6 bg-white/80 backdrop-blur">
          <h2 className="font-semibold text-xl mb-4 text-indigo-800">题目信息</h2>
          <div className="grid gap-2 text-sm">
            <p>{"• AB = 2 单位，CD = 3 单位"}</p>
            <p>{"• 点 M 位置：-6，点 N 位置：12"}</p>
            <p>{"• 点 A 从 M 出发，向右移动，速度 2 单位/秒"}</p>
            <p>{"• 点 C 从 N 出发，在 N 和 M 之间往返，速度 4 单位/秒"}</p>
          </div>
        </Card>

        {/* 控制面板 */}
        <Card className="p-6 bg-white/80 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button onClick={() => setIsPlaying(!isPlaying)} size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                {isPlaying ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                {isPlaying ? "暂停" : "播放"}
              </Button>
              <Button
                onClick={() => {
                  setTime(0)
                  setIsPlaying(false)
                  setIsPausing(false)
                  if (pauseTimeoutRef.current) {
                    clearTimeout(pauseTimeoutRef.current)
                  }
                }}
                variant="outline"
                size="lg"
              >
                <RotateCcw className="mr-2 h-5 w-5" />
                重置
              </Button>
            </div>

            <div className="flex items-center gap-4 flex-1 max-w-xs">
              <span className="text-sm font-medium whitespace-nowrap">速度：</span>
              <Slider
                value={[manualSpeed]}
                onValueChange={([v]) => setManualSpeed(v)}
                min={0.1}
                max={3}
                step={0.1}
                className="flex-1"
              />
              <span className="text-sm font-medium w-12">{manualSpeed}x</span>
            </div>
          </div>
        </Card>

        {/* 数轴可视化 */}
        <Card className="p-8 bg-white/80 backdrop-blur">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-xl text-indigo-800">数轴动画</h2>
              <div className="text-right">
                <p className="font-mono text-2xl font-bold text-indigo-600">t = {time.toFixed(2)}s</p>
                <p className="font-mono text-xl font-bold text-amber-600 mt-1">重叠长度 = {overlap.toFixed(2)}</p>
                <p className="text-sm text-indigo-500">实际速度：{speed.toFixed(1)}x</p>
                {isPausing && <p className="text-sm text-orange-600 font-semibold mt-1">暂停中...</p>}
              </div>
            </div>

            <svg width="100%" height="200" className="overflow-visible">
              {/* 数轴 */}
              <line x1="0" y1="100" x2="100%" y2="100" stroke="#94a3b8" strokeWidth="2" />

              {/* 刻度和标签 */}
              {[-10, -5, 0, 5, 10, 15, 20].map((x) => (
                <g key={x}>
                  <line x1={toScreenX(x)} y1="95" x2={toScreenX(x)} y2="105" stroke="#64748b" strokeWidth="2" />
                  <text x={toScreenX(x)} y="125" textAnchor="middle" className="text-sm fill-slate-600">
                    {x}
                  </text>
                </g>
              ))}

              {/* 固定点 M 和 N */}
              <circle cx={toScreenX(M)} cy="100" r="6" fill="#8b5cf6" />
              <text x={toScreenX(M)} y="145" textAnchor="middle" className="text-sm font-bold fill-purple-600">
                M
              </text>

              <circle cx={toScreenX(N)} cy="100" r="6" fill="#8b5cf6" />
              <text x={toScreenX(N)} y="145" textAnchor="middle" className="text-sm font-bold fill-purple-600">
                N
              </text>

              {/* 线段 AB */}
              <line
                x1={toScreenX(posA)}
                y1="70"
                x2={toScreenX(posB)}
                y2="70"
                stroke="#ef4444"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx={toScreenX(posA)} cy="70" r="8" fill="#dc2626" />
              <text x={toScreenX(posA)} y="55" textAnchor="middle" className="text-sm font-bold fill-red-600">
                A
              </text>
              <circle cx={toScreenX(posB)} cy="70" r="8" fill="#dc2626" />
              <text x={toScreenX(posB)} y="55" textAnchor="middle" className="text-sm font-bold fill-red-600">
                B
              </text>

              {/* 线段 CD */}
              <line
                x1={toScreenX(posC)}
                y1="130"
                x2={toScreenX(posD)}
                y2="130"
                stroke="#3b82f6"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx={toScreenX(posC)} cy="130" r="8" fill="#2563eb" />
              <text x={toScreenX(posC)} y="165" textAnchor="middle" className="text-sm font-bold fill-blue-600">
                C
              </text>
              <circle cx={toScreenX(posD)} cy="130" r="8" fill="#2563eb" />
              <text x={toScreenX(posD)} y="165" textAnchor="middle" className="text-sm font-bold fill-blue-600">
                D
              </text>

              {/* 重叠部分高亮 */}
              {overlap > 0 && (
                <rect
                  x={toScreenX(Math.max(Math.min(posA, posB), Math.min(posC, posD)))}
                  y="85"
                  width={overlap * 20}
                  height="30"
                  fill="#fbbf24"
                  opacity="0.4"
                />
              )}
            </svg>
          </div>
        </Card>

        {/* 实时数据 */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6 bg-white/80 backdrop-blur">
            <h3 className="font-semibold text-lg mb-4 text-indigo-800">实时位置</h3>
            <div className="space-y-2 text-sm">
              <p>
                {"点 A："}
                <span className="font-mono font-bold text-red-600">{posA.toFixed(2)}</span>
              </p>
              <p>
                {"点 B："}
                <span className="font-mono font-bold text-red-600">{posB.toFixed(2)}</span>
              </p>
              <p>
                {"点 C："}
                <span className="font-mono font-bold text-blue-600">{posC.toFixed(2)}</span>
              </p>
              <p>
                {"点 D："}
                <span className="font-mono font-bold text-blue-600">{posD.toFixed(2)}</span>
              </p>
              <div className="pt-3 mt-3 border-t-2 border-amber-200 bg-amber-50 -mx-3 -mb-3 px-3 py-3 rounded-b-lg">
                <p className="text-base font-semibold">
                  {"线段重叠长度："}
                  <span className="font-mono font-bold text-amber-600 text-2xl">{overlap.toFixed(2)}</span>
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur">
            <h3 className="font-semibold text-lg mb-4 text-indigo-800">题目条件检测</h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-gray-50 border">
                <p className="text-sm font-medium">{"条件①：点A到达原点左侧距离2"}</p>
                <p className="text-xs mt-1 text-gray-600">{"目标：点A位置 = -2"}</p>
                <p className="text-xs mt-1">
                  {"点A当前位置："}
                  <span
                    className={`font-mono font-bold ${Math.abs(posA - -2) < 0.1 ? "text-green-600" : "text-gray-700"}`}
                  >
                    {posA.toFixed(2)}
                  </span>
                </p>
                {Math.abs(posA - -2) < 0.1 && (
                  <p className="text-xs mt-1 font-bold text-green-700">
                    {"✓ 已满足！AD长度 = "}
                    {(posD - posA).toFixed(2)}
                  </p>
                )}
              </div>

              <div className="p-3 rounded-lg bg-gray-50 border">
                <p className="text-sm font-medium">{"条件②：AB与CD重合部分长度为1"}</p>
                <p className="text-xs mt-1 text-gray-600">{"目标：重叠长度 = 1"}</p>
                <p className="text-xs mt-1">
                  {"当前重叠长度："}
                  <span
                    className={`font-mono font-bold ${Math.abs(overlap - 1) < 0.1 ? "text-green-600" : "text-gray-700"}`}
                  >
                    {overlap.toFixed(2)}
                  </span>
                </p>
                {Math.abs(overlap - 1) < 0.1 && (
                  <p className="text-xs mt-1 font-bold text-green-700">
                    {"✓ 已满足！t = "}
                    {time.toFixed(2)} 秒
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* 答案提示 */}
        <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <h3 className="font-semibold text-lg mb-3 text-indigo-900">解题提示</h3>
          <div className="space-y-2 text-sm text-indigo-800">
            <p>{"• 第(1)问答案：AB = 2，CD = 3"}</p>
            <p>{"• 第(2)问①：当点A位于 x = -2 时，观察AD的长度"}</p>
            <p>{"• 第(2)问②：当重叠长度等于1时，记录时间t的值"}</p>
            <p className="pt-2 text-xs text-indigo-600">
              {"提示：点击播放按钮，观察动画中的变化，当绿色高亮出现时即为答案！"}
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}

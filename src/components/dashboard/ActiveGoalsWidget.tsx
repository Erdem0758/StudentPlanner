'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, ArrowRight } from 'lucide-react'

// Helper to get start/end of current week (assuming Mon-Sun)
const getWeekRange = () => {
    const now = new Date()
    const day = now.getDay()
    const diff = now.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday

    const start = new Date(now.setDate(diff))
    start.setHours(0, 0, 0, 0)

    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    end.setHours(23, 59, 59, 999)

    return { start, end }
}

export function ActiveGoalsWidget() {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [activeGoals, setActiveGoals] = useState<any[]>([])

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // 1. Fetch Weekly Subject Goals
            const { data: goals } = await supabase
                .from('goals')
                .select('target_minutes, subject:subjects(id, name, color)')
                .eq('user_id', user.id)
                .eq('type', 'WEEKLY_SUBJECT')
                .gt('target_minutes', 0) // Only fetch active goals

            if (!goals || goals.length === 0) {
                setLoading(false)
                return
            }

            // 2. Fetch Weekly Progress for these subjects
            const { start, end } = getWeekRange()
            const { data: sessions } = await supabase
                .from('study_sessions')
                .select('subject_id, duration_minutes')
                .eq('user_id', user.id)
                .gte('created_at', start.toISOString())
                .lte('created_at', end.toISOString())

            // 3. Map Progress
            const progressMap: Record<string, number> = {}
            sessions?.forEach(s => {
                if (s.subject_id) {
                    progressMap[s.subject_id] = (progressMap[s.subject_id] || 0) + (s.duration_minutes || 0)
                }
            })

            // 4. Combine
            const combined = goals.map((g: any) => ({
                id: g.subject.id,
                name: g.subject.name,
                color: g.subject.color,
                target: g.target_minutes,
                current: progressMap[g.subject.id] || 0
            }))

            // Sort by progress or name? Maybe by completion % descending to show what's moving
            setActiveGoals(combined.slice(0, 4)) // Show max 4

        } catch (error) {
            console.error('Error fetching active goals:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="h-[200px] bg-slate-50 rounded-2xl animate-pulse" />

    if (activeGoals.length === 0) {
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col items-center justify-center text-center">
                <p className="text-slate-500 mb-2">No weekly goals set</p>
                <Link href="/dashboard/goals" className="text-sm text-indigo-600 font-medium hover:underline">
                    Set goals for this week
                </Link>
            </div>
        )
    }

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-900">Weekly Targets</h3>
                <Link href="/dashboard/goals" className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1">
                    Manage <ArrowRight className="w-3 h-3" />
                </Link>
            </div>

            <div className="space-y-4 flex-1">
                {activeGoals.map(goal => {
                    const percentage = Math.min(100, (goal.current / goal.target) * 100)
                    const color = goal.color || '#3b82f6'

                    return (
                        <div key={goal.id}>
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-2.5 h-2.5 rounded-full"
                                        style={{ backgroundColor: color }}
                                    />
                                    <span className="text-sm font-medium text-slate-700">{goal.name}</span>
                                </div>
                                <span className="text-xs text-slate-500 px-1.5 py-0.5 bg-slate-100 rounded-md">
                                    {Math.round(goal.current / 60)}h / {Math.round(goal.target / 60)}h
                                </span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${percentage}%`, backgroundColor: color }}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

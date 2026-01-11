'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Flame, Target, Trophy, Edit2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function DailyGoalWidget() {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [dailyGoal, setDailyGoal] = useState(0) // in minutes
    const [todayStudy, setTodayStudy] = useState(0) // in minutes
    const [streak, setStreak] = useState(0)
    const [isEditing, setIsEditing] = useState(false)
    const [newGoalHours, setNewGoalHours] = useState('')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // 1. Get Daily Goal
            const { data: goalData } = await supabase
                .from('goals')
                .select('target_minutes')
                .eq('user_id', user.id)
                .eq('type', 'DAILY')
                .single()

            if (goalData) setDailyGoal(goalData.target_minutes)

            // 2. Get Today's Study
            const today = new Date().toISOString().split('T')[0]
            const { data: sessions } = await supabase
                .from('study_sessions')
                .select('duration_minutes')
                .gte('created_at', `${today}T00:00:00`)
                .lte('created_at', `${today}T23:59:59`)
                .eq('user_id', user.id)

            const totalMinutes = sessions?.reduce((acc, curr) => acc + (curr.duration_minutes || 0), 0) || 0
            setTodayStudy(totalMinutes)

            // 3. Simple Streak Calc (Mock or real?)
            // Real streak calc is heavy in SQL. Let's do a simplified checking of last 7 days for now or simple "if yesterday met target".
            // For MVP, we'll check just yesterday. To be robust, we need a separate 'streaks' table or a cloud function.
            // Let's implement a client-side check for the last 3 days to show *something*.
            checkStreak(user.id, goalData?.target_minutes || 0)

        } catch (error) {
            console.error('Error fetching goal data:', error)
        } finally {
            setLoading(false)
        }
    }

    const checkStreak = async (userId: string, target: number) => {
        if (target === 0) return

        // Check last 5 days
        const { data: lastSessions } = await supabase
            .from('study_sessions')
            .select('created_at, duration')
            .gte('created_at', new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString())
            .eq('user_id', userId)

        // Group by day
        const dayMap: Record<string, number> = {}
        lastSessions?.forEach(s => {
            const day = s.created_at.split('T')[0]
            dayMap[day] = (dayMap[day] || 0) + s.duration
        })

        let currentStreak = 0
        const today = new Date().toISOString().split('T')[0]

        // Loop backwards from yesterday
        for (let i = 1; i <= 30; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const dateParams = d.toISOString().split('T')[0]

            if ((dayMap[dateParams] || 0) >= target) {
                currentStreak++
            } else {
                break
            }
        }

        // If today matches target, add 1? Usually streak implies completed days. 
        // Some apps include today if completed.
        if (todayStudy >= target && target > 0) currentStreak++

        setStreak(currentStreak)
    }

    const handleUpdateGoal = async () => {
        const minutes = parseFloat(newGoalHours) * 60
        if (isNaN(minutes) || minutes <= 0) return

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Manual upsert for Daily Goal
            const { data: existing } = await supabase
                .from('goals')
                .select('id')
                .eq('user_id', user.id)
                .eq('type', 'DAILY')
                .single()

            if (existing) {
                const { error } = await supabase
                    .from('goals')
                    .update({ target_minutes: minutes })
                    .eq('id', existing.id)
                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('goals')
                    .insert({
                        user_id: user.id,
                        type: 'DAILY',
                        target_minutes: minutes
                    })
                if (error) throw error
            }

            setDailyGoal(minutes)
            setIsEditing(false)
            // Re-fetch to update streaks potentially
            checkStreak(user.id, minutes)
        } catch (err) {
            console.error(err)
        }
    }

    if (loading) return null // or skeleton

    const progress = dailyGoal > 0 ? Math.min(100, (todayStudy / dailyGoal) * 100) : 0
    const remaining = Math.max(0, dailyGoal - todayStudy)

    // Circular Chart Data
    const data = [
        { name: 'Completed', value: todayStudy },
        { name: 'Remaining', value: Math.max(0, dailyGoal - todayStudy) }
    ]
    const COLORS = ['#10b981', '#1e293b'] // Emerald and dark slate

    return (
        <Card className="border-l-4 border-l-emerald-500 shadow-sm relative overflow-hidden">

            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Target className="w-24 h-24" />
            </div>

            <CardHeader className="pb-2 flex flex-row items-center justify-between z-10 relative">
                <CardTitle className="text-lg flex items-center gap-2">
                    Daily Goal
                </CardTitle>
                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Edit2 className="w-4 h-4" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Set Daily Study Goal</DialogTitle>
                        </DialogHeader>
                        <div className="flex items-center gap-4 py-4">
                            <Input
                                type="number"
                                placeholder="Hours (e.g. 4)"
                                value={newGoalHours}
                                onChange={e => setNewGoalHours(e.target.value)}
                            />
                            <Button onClick={handleUpdateGoal}>Save</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </CardHeader>

            <CardContent className="z-10 relative">
                <div className="flex items-center gap-6">
                    {/* Progress Circle */}
                    <div className="relative w-32 h-32 flex-shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={60}
                                    startAngle={90}
                                    endAngle={-270}
                                    dataKey="value"
                                    cornerRadius={10}
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? (progress >= 100 ? '#10b981' : '#3b82f6') : '#f1f5f933'} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-xl font-bold">{Math.round(progress)}%</span>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-2xl font-bold">
                            {Math.floor(todayStudy / 60)}h {todayStudy % 60}m
                            <span className="text-sm font-normal text-muted-foreground">/ {Math.floor(dailyGoal / 60)}h</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {remaining > 0 ? `${Math.floor(remaining / 60)}h ${remaining % 60}m left to hit target` : 'Goal smashed! 🎉'}
                        </p>

                        {/* Streak */}
                        <div className="pt-2 flex items-center gap-2 text-orange-500 font-medium animate-pulse">
                            <Flame className="w-4 h-4 fill-orange-500" />
                            <span>{streak} Day Streak</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

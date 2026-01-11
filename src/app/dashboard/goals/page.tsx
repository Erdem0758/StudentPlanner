'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Target, Plus, Edit2, Loader2, Trophy, Flame } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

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

export default function GoalsPage() {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [subjects, setSubjects] = useState<any[]>([])
    const [goals, setGoals] = useState<Record<string, number>>({}) // subjectId -> targetMinutes
    const [progress, setProgress] = useState<Record<string, number>>({}) // subjectId -> currentMinutes

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingSubject, setEditingSubject] = useState<string | null>(null)
    const [targetHours, setTargetHours] = useState('')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // 1. Fetch Subjects
            const { data: subs } = await supabase.from('subjects').select('*').order('name')
            setSubjects(subs || [])

            // 2. Fetch Goals
            const { data: goalData } = await supabase
                .from('goals')
                .select('subject_id, target_minutes')
                .eq('user_id', user.id)
                .eq('type', 'WEEKLY_SUBJECT')

            const goalMap: Record<string, number> = {}
            goalData?.forEach(g => {
                if (g.subject_id) goalMap[g.subject_id] = g.target_minutes
            })
            setGoals(goalMap)

            // 3. Fetch Weekly Progress
            const { start, end } = getWeekRange()

            const { data: sessions } = await supabase
                .from('study_sessions')
                .select('subject_id, duration_minutes')
                .eq('user_id', user.id)
                .gte('created_at', start.toISOString())
                .lte('created_at', end.toISOString())

            const progressMap: Record<string, number> = {}
            sessions?.forEach(s => {
                if (s.subject_id) {
                    progressMap[s.subject_id] = (progressMap[s.subject_id] || 0) + (s.duration_minutes || 0)
                }
            })
            setProgress(progressMap)

        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveGoal = async () => {
        if (!editingSubject || !targetHours) return

        const minutes = parseFloat(targetHours) * 60
        if (minutes <= 0) return

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Manually check if goal exists to avoid partial index upsert issues
            const { data: existing } = await supabase
                .from('goals')
                .select('id')
                .eq('user_id', user.id)
                .eq('type', 'WEEKLY_SUBJECT')
                .eq('subject_id', editingSubject)
                .single()

            if (existing) {
                // Update
                const { error } = await supabase
                    .from('goals')
                    .update({ target_minutes: minutes })
                    .eq('id', existing.id)
                if (error) throw error
            } else {
                // Insert
                const { error } = await supabase
                    .from('goals')
                    .insert({
                        user_id: user.id,
                        type: 'WEEKLY_SUBJECT',
                        subject_id: editingSubject,
                        target_minutes: minutes
                    })
                if (error) throw error
            }

            setGoals(prev => ({ ...prev, [editingSubject]: minutes }))
            setIsDialogOpen(false)
            setEditingSubject(null)
            setTargetHours('')
        } catch (error: any) {
            console.error('Failed to save goal:', error.message || error)
            alert('Failed to save goal. Please try again.')
        }
    }

    const openEdit = (subId: string, currentTarget: number) => {
        setEditingSubject(subId)
        setTargetHours(currentTarget > 0 ? (currentTarget / 60).toString() : '')
        setIsDialogOpen(true)
    }

    if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        Weekly Goals
                    </h1>
                    <p className="text-muted-foreground">
                        Set targets for each subject and crush your study week!
                    </p>
                </div>
            </div>

            {subjects.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    No subjects found. Visit Subjects page to add some.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map(sub => {
                        const target = goals[sub.id] || 0
                        const current = progress[sub.id] || 0
                        const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0

                        return (
                            <Card key={sub.id} className="border-t-4 shadow-sm hover:shadow-md transition-shadow" style={{ borderTopColor: sub.color || '#3b82f6' }}>
                                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                    <CardTitle className="text-lg">{sub.name}</CardTitle>
                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => openEdit(sub.id, target)}>
                                        {target > 0 ? <Edit2 className="w-4 h-4 text-muted-foreground" /> : <Plus className="w-4 h-4" />}
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    {target > 0 ? (
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm">
                                                <span className="font-medium text-muted-foreground">
                                                    {Math.floor(current / 60)}h {current % 60}m
                                                    <span className="text-xs ml-1">done</span>
                                                </span>
                                                <span className="font-bold">
                                                    {Math.floor(target / 60)}h target
                                                </span>
                                            </div>

                                            {/* Custom Progress Bar since we might not have shadcn component installed yet */}
                                            <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                                                <div
                                                    className="h-full transition-all duration-500 ease-out rounded-full"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        backgroundColor: sub.color || '#3b82f6'
                                                    }}
                                                />
                                            </div>

                                            {percentage >= 100 && (
                                                <div className="flex items-center justify-center gap-1 text-xs font-bold text-green-600 animate-pulse pt-1">
                                                    <Flame className="w-3 h-3" /> GOAL REACHED!
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-4 text-sm text-muted-foreground flex flex-col items-center gap-2">
                                            <span>No weekly goal set.</span>
                                            <span className="text-xs opacity-70">Click + above to add one.</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Set Weekly Goal</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Target Hours (This Week)</label>
                            <Input
                                type="number"
                                placeholder="e.g. 5"
                                value={targetHours}
                                onChange={e => setTargetHours(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">How many hours do you want to study this subject this week?</p>
                        </div>
                        <Button className="w-full" onClick={handleSaveGoal}>Save Goal</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Play, Pause, Square, History, Clock, Calendar, BookOpen } from 'lucide-react'

interface Subject {
    id: string
    name: string
    color: string | null
}

export default function StudySessionsPage() {
    const supabase = createClient()
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [sessions, setSessions] = useState<any[]>([])
    const [selectedSubject, setSelectedSubject] = useState<string>('')
    const [isRunning, setIsRunning] = useState(false)
    const [time, setTime] = useState(0)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    // Load state on mount
    useEffect(() => {
        const savedState = localStorage.getItem('study_timer_state')
        if (savedState) {
            try {
                const { time: savedTime, isRunning: wasRunning, selectedSubject: savedSub, lastTick } = JSON.parse(savedState)

                if (savedSub) setSelectedSubject(savedSub)

                if (wasRunning) {
                    const now = Date.now()
                    const elapsed = Math.floor((now - lastTick) / 1000)
                    const newTime = (savedTime || 0) + elapsed
                    setTime(newTime)
                    setIsRunning(true)

                    // Restart interval
                    timerRef.current = setInterval(() => {
                        setTime(prev => prev + 1)
                    }, 1000)
                } else {
                    setTime(savedTime || 0)
                }
            } catch (e) {
                console.error('Failed to parse saved timer state', e)
            }
        }

        fetchSubjects()
        fetchSessions()

        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [])

    // Save state on change
    useEffect(() => {
        const state = {
            time,
            isRunning,
            selectedSubject,
            lastTick: Date.now()
        }
        localStorage.setItem('study_timer_state', JSON.stringify(state))
    }, [time, isRunning, selectedSubject])

    const fetchSubjects = async () => {
        const { data } = await supabase.from('subjects').select('id, name, color')
        if (data) setSubjects(data)
    }

    const fetchSessions = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('study_sessions')
            .select('id, created_at, duration_minutes, subject:subjects(name, color)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(10)

        if (data) setSessions(data)
    }

    const toggleTimer = () => {
        if (selectedSubject === '') {
            alert('Please select a subject first')
            return
        }

        if (isRunning) {
            // Pause
            setIsRunning(false)
            if (timerRef.current) clearInterval(timerRef.current)
        } else {
            // Start
            setIsRunning(true)
            timerRef.current = setInterval(() => {
                setTime(prev => prev + 1)
            }, 1000)
        }
    }

    const stopTimer = async () => {
        if (!confirm('Are you sure you want to stop and save this session?')) return

        setIsRunning(false)
        if (timerRef.current) clearInterval(timerRef.current)

        const durationMinutes = Math.round(time / 60)

        if (durationMinutes > 0) {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    await supabase.from('study_sessions').insert({
                        user_id: user.id,
                        subject_id: selectedSubject,
                        duration_minutes: durationMinutes
                    })
                    alert(`Saved ${durationMinutes} minutes of study time!`)
                    fetchSessions()
                }
            } catch (error: any) {
                console.error('Error saving session:', error)
                alert('Failed to save session: ' + (error.message || JSON.stringify(error)))
            }
        } else {
            alert('Session too short to save (< 1 min)')
        }

        // Reset and clear storage
        setTime(0)
        setSelectedSubject('')
        localStorage.removeItem('study_timer_state')
    }

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = seconds % 60
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }

    return (
        <div className="container py-8 max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-center">Study Timer</h1>

            <Card className="mb-8 border-[hsl(var(--primary))] shadow-lg shadow-[hsl(var(--primary)/0.1)]">
                <CardHeader>
                    <CardTitle className="text-center text-muted-foreground uppercase tracking-widest text-sm">
                        Current Session
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <div className="text-8xl font-mono font-bold mb-8 tabular-nums tracking-tighter">
                        {formatTime(time)}
                    </div>

                    <div className="mb-8">
                        <select
                            className="input-field text-center text-lg py-3"
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            disabled={isRunning}
                        >
                            <option value="">Select a Subject...</option>
                            {subjects.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-center gap-4">
                        <Button
                            size="lg"
                            className={`w-32 h-16 text-lg rounded-full transition-all ${isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-green-500 hover:bg-green-600'}`}
                            onClick={toggleTimer}
                        >
                            {isRunning ? (
                                <>
                                    <Pause className="w-6 h-6 mr-2 fill-current" /> Pause
                                </>
                            ) : (
                                <>
                                    <Play className="w-6 h-6 mr-2 fill-current" /> Start
                                </>
                            )}
                        </Button>

                        {(time > 0 || isRunning) && (
                            <Button
                                size="lg"
                                variant="destructive"
                                className="w-32 h-16 text-lg rounded-full"
                                onClick={stopTimer}
                            >
                                <Square className="w-6 h-6 mr-2 fill-current" /> Stop
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="text-left">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <History className="w-5 h-5" /> Recent Sessions
                </h2>

                <div className="space-y-3">
                    {sessions.length > 0 ? (
                        sessions.map((session) => (
                            <div key={session.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: session.subject?.color || '#cbd5e1' }}
                                    >
                                        <BookOpen className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900">{session.subject?.name || 'Unknown Subject'}</h3>
                                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(session.created_at).toLocaleDateString()}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-lg font-bold text-indigo-600">{session.duration_minutes}</span>
                                    <span className="text-xs text-slate-500 ml-1">min</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            No recent sessions found. Start the timer to log one!
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

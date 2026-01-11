import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Plus, BookOpen, Clock } from 'lucide-react'
import Link from 'next/link'
import { TrialProgressWidget } from '@/components/dashboard/TrialProgressWidget'
import { ActiveGoalsWidget } from '@/components/dashboard/ActiveGoalsWidget'

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return redirect('/login')

    // Fetch todays sessions
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data: todaysSessions } = await supabase
        .from('study_sessions')
        .select(`
            id, 
            duration_minutes, 
            created_at, 
            subject:subjects(id, name, color)
        `)
        .gte('created_at', today.toISOString())
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    const { data: dailyGoalData } = await supabase
        .from('goals')
        .select('target_minutes')
        .eq('user_id', user.id)
        .eq('type', 'DAILY')
        .single()
    const dailyTarget = dailyGoalData?.target_minutes || 0

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        Daily Study Sessions
                    </h1>
                    <p className="text-slate-500 mt-2">
                        Track your academic progress and stay consistent.
                    </p>
                </div>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm font-medium">
                    <Plus className="w-4 h-4" /> Start Session
                </Button>
            </div>

            {/* Content Grid */}
            <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Today's Sessions</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Active Sessions */}
                    {todaysSessions && todaysSessions.length > 0 ? (
                        todaysSessions.map((session: any) => (
                            <div key={session.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow cursor-pointer">
                                {/* Icon Box */}
                                <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 text-indigo-600">
                                    <BookOpen className="w-6 h-6" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-semibold text-slate-900 text-lg">
                                            {session.subject?.name || 'Unknown'}
                                        </h3>
                                        {/* Optional Chevron or Action could go here */}
                                    </div>
                                    <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {session.duration_minutes} min today
                                    </p>

                                    {dailyTarget > 0 && (
                                        <div className="mt-3">
                                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                                <div
                                                    className="bg-indigo-500 h-full rounded-full"
                                                    style={{ width: `${Math.min(100, (session.duration_minutes / dailyTarget) * 100)}%` }}
                                                />
                                            </div>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {Math.round((session.duration_minutes / dailyTarget) * 100)}% of daily goal
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        // Empty State Card
                        <div className="col-span-1 bg-white p-8 rounded-2xl border border-slate-200 border-dashed flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                                <Plus className="w-6 h-6 text-slate-400" />
                            </div>
                            <p className="font-medium text-slate-900">No sessions yet</p>
                            <p className="text-sm text-slate-500">Start studying to track progress.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Other Sections (Goals, Trials) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                {/* Active Goals Section */}
                <div className="h-full">
                    <ActiveGoalsWidget />
                </div>


            </div>
        </div>
    )
}

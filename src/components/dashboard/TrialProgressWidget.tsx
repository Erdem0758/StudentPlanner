'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

// Simplified Trial Type
interface TrialExam {
    id: string
    exam_date: string
    exam_type: 'TYT' | 'AYT'
    // ... we only need net scores really, or fields to calc it
    tyt_turkish?: number
    tyt_social?: number
    tyt_math?: number
    tyt_science?: number
    ayt_math?: number
    ayt_literature?: number
    ayt_physics?: number
    ayt_chemistry?: number
    ayt_biology?: number
    ayt_history_1?: number
    ayt_geography_1?: number
    ayt_history_2?: number
    ayt_geography_2?: number
    ayt_philosophy?: number
    ayt_religion?: number
}

export function TrialProgressWidget() {
    const [data, setData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchData = async () => {
            const { data: trials, error } = await supabase
                .from('trial_exams')
                .select('*')
                .order('exam_date', { ascending: true }) // Oldest first for chart
                .limit(10) // Last 10 exams

            if (error) {
                console.error('Error fetching trials for widget:', error)
                setLoading(false)
                return
            }

            if (trials) {
                const processed = trials.map((t: any) => ({
                    date: new Date(t.exam_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }),
                    net: calculateTotal(t),
                    type: t.exam_type
                }))
                setData(processed)
            }
            setLoading(false)
        }
        fetchData()
    }, [])

    const calculateTotal = (trial: any) => {
        // Same calculation as TrialsPage
        if (trial.exam_type === 'TYT') {
            return (Number(trial.tyt_turkish) || 0) + (Number(trial.tyt_social) || 0) + (Number(trial.tyt_math) || 0) + (Number(trial.tyt_science) || 0)
        } else {
            const fields = [
                'ayt_math', 'ayt_literature',
                'ayt_history_1', 'ayt_geography_1',
                'ayt_history_2', 'ayt_geography_2', 'ayt_philosophy', 'ayt_religion',
                'ayt_physics', 'ayt_chemistry', 'ayt_biology'
            ]
            return fields.reduce((sum, field) => sum + (Number(trial[field]) || 0), 0)
        }
    }

    if (loading) return <div className="h-[200px] bg-slate-50 rounded-2xl animate-pulse" />

    if (data.length === 0) {
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-[200px] flex flex-col items-center justify-center text-center">
                <p className="text-slate-500 mb-2">No trial results yet</p>
                <Link href="/dashboard/trials" className="text-sm text-indigo-600 font-medium hover:underline">
                    Log your first exam
                </Link>
            </div>
        )
    }

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full min-h-[250px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-900">Net Progress</h3>
                <Link href="/dashboard/trials" className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1">
                    Details <ArrowRight className="w-3 h-3" />
                </Link>
            </div>

            <div className="flex-1 w-full min-h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            interval="preserveStartEnd"
                        />
                        <YAxis
                            hide={true}
                            domain={['dataMin - 5', 'dataMax + 5']}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ stroke: '#e2e8f0' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="net"
                            stroke="#4f46e5"
                            strokeWidth={3}
                            dot={{ fill: '#4f46e5', r: 4, strokeWidth: 0 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Calendar, BookOpen } from 'lucide-react'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts'

// Define the shape of our data
interface TrialExam {
    id: string
    exam_name: string | null
    exam_date: string
    exam_type: 'TYT' | 'AYT'

    // TYT
    tyt_turkish?: number
    tyt_math?: number
    tyt_social?: number
    tyt_science?: number

    // AYT (Common ones for brevity in list, but all in DB)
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

export default function TrialsPage() {
    const supabase = createClient()
    const [trials, setTrials] = useState<TrialExam[]>([])
    const [loading, setLoading] = useState(true)
    const [isAdding, setIsAdding] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [examType, setExamType] = useState<'TYT' | 'AYT'>('TYT')

    // Form State
    const [formData, setFormData] = useState<any>({
        exam_name: '',
        exam_date: new Date().toISOString().split('T')[0],
        // TYT defaults
        tyt_turkish: '', tyt_social: '', tyt_math: '', tyt_science: '',
        // AYT defaults
        ayt_math: '', ayt_literature: '',
        ayt_history_1: '', ayt_geography_1: '',
        ayt_history_2: '', ayt_geography_2: '', ayt_philosophy: '', ayt_religion: '',
        ayt_physics: '', ayt_chemistry: '', ayt_biology: '',
    })

    const resetForm = () => {
        setFormData({
            exam_name: '',
            exam_date: new Date().toISOString().split('T')[0],
            tyt_turkish: '', tyt_social: '', tyt_math: '', tyt_science: '',
            ayt_math: '', ayt_literature: '',
            ayt_history_1: '', ayt_geography_1: '',
            ayt_history_2: '', ayt_geography_2: '', ayt_philosophy: '', ayt_religion: '',
            ayt_physics: '', ayt_chemistry: '', ayt_biology: '',
        })
        setEditingId(null)
        setIsAdding(false)
    }

    useEffect(() => {
        fetchTrials()
    }, [])

    const fetchTrials = async () => {
        try {
            const { data, error } = await supabase
                .from('trial_exams')
                .select('*')
                .order('exam_date', { ascending: false })

            if (error) throw error
            setTrials(data || [])
        } catch (error) {
            console.error('Error fetching trials:', error)
        } finally {
            setLoading(false)
        }
    }

    // Limits
    const LIMITS = {
        tyt_turkish: 40, tyt_social: 20, tyt_math: 40, tyt_science: 20,
        ayt_math: 40, ayt_literature: 24,
        ayt_history_1: 10, ayt_geography_1: 6,
        ayt_history_2: 11, ayt_geography_2: 11, ayt_philosophy: 12, ayt_religion: 6,
        ayt_physics: 14, ayt_chemistry: 13, ayt_biology: 13
    }

    const calculateTotal = (trial: TrialExam) => {
        if (trial.exam_type === 'TYT') {
            return (Number(trial.tyt_turkish) || 0) + (Number(trial.tyt_social) || 0) + (Number(trial.tyt_math) || 0) + (Number(trial.tyt_science) || 0)
        } else {
            // AYT Total
            const fields = [
                'ayt_math', 'ayt_literature',
                'ayt_history_1', 'ayt_geography_1',
                'ayt_history_2', 'ayt_geography_2', 'ayt_philosophy', 'ayt_religion',
                'ayt_physics', 'ayt_chemistry', 'ayt_biology'
            ]
            return fields.reduce((sum, field) => sum + (Number((trial as any)[field]) || 0), 0)
        }
    }

    const handleInputChange = (field: string, value: string, limit: number) => {
        if (value === '') {
            setFormData({ ...formData, [field]: '' })
            return
        }
        const num = parseFloat(value)
        if (!isNaN(num) && num >= 0 && num <= limit) {
            setFormData({ ...formData, [field]: value })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user')

            const cleanData: any = {
                user_id: user.id,
                exam_type: examType,
                exam_name: formData.exam_name || `${examType} Trial`,
                exam_date: formData.exam_date,
            }

            // Helper to add if present and validate
            const addIf = (key: string) => {
                if (formData[key]) {
                    const val = Number(formData[key])
                    const limit = (LIMITS as any)[key]
                    if (limit && val > limit) {
                        throw new Error(`${key.replace(/_/g, ' ').toUpperCase()} cannot be higher than ${limit}.`)
                    }
                    if (val < 0) {
                        throw new Error(`${key.replace(/_/g, ' ').toUpperCase()} cannot be negative.`)
                    }
                    cleanData[key] = val
                }
            }

            if (examType === 'TYT') {
                addIf('tyt_turkish'); addIf('tyt_social'); addIf('tyt_math'); addIf('tyt_science');
            } else {
                addIf('ayt_math'); addIf('ayt_literature');
                addIf('ayt_history_1'); addIf('ayt_geography_1');
                addIf('ayt_history_2'); addIf('ayt_geography_2'); addIf('ayt_philosophy'); addIf('ayt_religion');
                addIf('ayt_physics'); addIf('ayt_chemistry'); addIf('ayt_biology');
            }

            if (editingId) {
                // Update
                const { error } = await supabase
                    .from('trial_exams')
                    .update(cleanData)
                    .eq('id', editingId)

                if (error) throw error

                // Update local state
                setTrials(trials.map(t => t.id === editingId ? { ...t, ...cleanData } : t))
                // Re-fetch to be sure of data consistency or just use what we have (cleanData doesn't have ID so map logic is tricky if we don't merge)
                // Better to simple re-fetch or merge carefully:
                // Actually, let's just refresh list or merge:
                setTrials(trials.map(t => t.id === editingId ? { ...t, ...cleanData, id: editingId } : t))

            } else {
                // Insert
                const { data, error } = await supabase
                    .from('trial_exams')
                    .insert([cleanData])
                    .select()
                    .single()

                if (error) throw error
                setTrials([data, ...trials])
            }

            resetForm()
        } catch (error: any) {
            console.error('Error saving trial:', error)
            alert('Error: ' + (error.message || error.error_description || 'Unknown error'))
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this result?')) return
        try {
            const { error } = await supabase.from('trial_exams').delete().eq('id', id)
            if (error) {
                console.error('Delete error:', error)
                alert('Failed to delete: ' + error.message)
                return
            }
            setTrials(trials.filter(t => t.id !== id))
        } catch (err) {
            console.error('Delete exception:', err)
            alert('An unexpected error occurred during deletion.')
        }
    }

    const handleEdit = (trial: TrialExam) => {
        setEditingId(trial.id)
        setExamType(trial.exam_type)
        setFormData({
            exam_name: trial.exam_name || '',
            exam_date: trial.exam_date,
            tyt_turkish: trial.tyt_turkish || '',
            tyt_social: trial.tyt_social || '',
            tyt_math: trial.tyt_math || '',
            tyt_science: trial.tyt_science || '',
            ayt_math: trial.ayt_math || '',
            ayt_literature: trial.ayt_literature || '',
            ayt_history_1: trial.ayt_history_1 || '',
            ayt_geography_1: trial.ayt_geography_1 || '',
            ayt_history_2: trial.ayt_history_2 || '',
            ayt_geography_2: trial.ayt_geography_2 || '',
            ayt_philosophy: trial.ayt_philosophy || '',
            ayt_religion: trial.ayt_religion || '',
            ayt_physics: trial.ayt_physics || '',
            ayt_chemistry: trial.ayt_chemistry || '',
            ayt_biology: trial.ayt_biology || '',
        })
        setIsAdding(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // Prepare Chart Data (Grouped by Date)
    const groupedData: Record<string, any> = {}

    trials.forEach(t => {
        const dateKey = t.exam_date // YYYY-MM-DD
        if (!groupedData[dateKey]) {
            groupedData[dateKey] = {
                date: new Date(t.exam_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
                fullDate: t.exam_date,
                name: t.exam_name || 'Mixed Trials',
                // We'll store details in separate keys or merged
                tyt_details: null,
                ayt_details: null,
                tyt_net: null,
                ayt_net: null
            }
        }

        if (t.exam_type === 'TYT') {
            groupedData[dateKey].tyt_net = calculateTotal(t)
            groupedData[dateKey].tyt_details = t
            // If it's just TYT, set name
            if (!groupedData[dateKey].ayt_details) groupedData[dateKey].name = t.exam_name || 'TYT Trial'
        } else {
            groupedData[dateKey].ayt_net = calculateTotal(t)
            groupedData[dateKey].ayt_details = t
            // If it's just AYT, set name
            if (!groupedData[dateKey].tyt_details) groupedData[dateKey].name = t.exam_name || 'AYT Trial'
        }

        // If both exist, maybe combine names or keep generic
        if (groupedData[dateKey].tyt_details && groupedData[dateKey].ayt_details) {
            groupedData[dateKey].name = 'TYT & AYT Trials'
        }
    })

    const chartData = Object.values(groupedData)
        .sort((a: any, b: any) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime())

    return (
        <div className="container py-8 max-w-5xl">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Trial Results</h1>
                    <p className="text-muted">Track your progress in TYT & AYT exams.</p>
                </div>
                <Button onClick={() => setIsAdding(!isAdding)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Result
                </Button>
            </div>

            {/* Progress Chart */}
            {trials.length > 0 && (
                <Card className="mb-8 hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Net Progress Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div style={{ width: '100%', height: 400 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                                        tickLine={false}
                                        axisLine={false}
                                        domain={[0, 'auto']}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-sm min-w-[200px]">
                                                        <p className="font-bold mb-1 text-popover-foreground">{data.name}</p>
                                                        <p className="text-xs text-muted-foreground mb-3">{data.fullDate}</p>

                                                        {/* TYT Section */}
                                                        {data.tyt_net !== null && (
                                                            <div className="mb-2">
                                                                <div className="flex justify-between font-bold text-base text-orange-500 border-b pb-1 mb-1">
                                                                    <span>TYT Net</span>
                                                                    <span>{data.tyt_net}</span>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                                                    <span className="flex justify-between"><span>TR:</span> <span>{data.tyt_details?.tyt_turkish || 0}</span></span>
                                                                    <span className="flex justify-between"><span>Mat:</span> <span>{data.tyt_details?.tyt_math || 0}</span></span>
                                                                    <span className="flex justify-between"><span>Soc:</span> <span>{data.tyt_details?.tyt_social || 0}</span></span>
                                                                    <span className="flex justify-between"><span>Sci:</span> <span>{data.tyt_details?.tyt_science || 0}</span></span>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* AYT Section */}
                                                        {data.ayt_net !== null && (
                                                            <div>
                                                                <div className="flex justify-between font-bold text-base text-blue-500 border-b pb-1 mb-1">
                                                                    <span>AYT Net</span>
                                                                    <span>{data.ayt_net}</span>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                                                    <span className="flex justify-between"><span>Mat:</span> <span>{data.ayt_details?.ayt_math || 0}</span></span>
                                                                    <span className="flex justify-between"><span>Lit:</span> <span>{data.ayt_details?.ayt_literature || 0}</span></span>
                                                                    <span className="flex justify-between"><span>Sci:</span> <span>{(data.ayt_details?.ayt_physics || 0) + (data.ayt_details?.ayt_chemistry || 0) + (data.ayt_details?.ayt_biology || 0)}</span></span>
                                                                    <span className="flex justify-between"><span>Soc:</span> <span>{(data.ayt_details?.ayt_history_1 || 0) + (data.ayt_details?.ayt_geography_1 || 0)}</span></span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Legend verticalAlign="top" height={36} iconType="circle" />
                                    <Line
                                        connectNulls
                                        type="monotone"
                                        dataKey="tyt_net"
                                        name="TYT Net"
                                        stroke="#f97316"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: '#f97316' }}
                                        activeDot={{ r: 6 }}
                                    />
                                    <Line
                                        connectNulls
                                        type="monotone"
                                        dataKey="ayt_net"
                                        name="AYT Net"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: '#3b82f6' }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            )}


            {isAdding && (
                <Card className="mb-8 border-[hsl(var(--primary))] animate-fade-in">
                    <CardHeader>
                        <CardTitle>{editingId ? 'Edit Trial Result' : 'New Trial Result'}</CardTitle>
                        <div className="flex gap-4 mt-4 bg-[hsl(var(--muted))] p-1 rounded-lg w-fit">
                            <button
                                onClick={() => setExamType('TYT')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${examType === 'TYT' ? 'bg-[hsl(var(--background))] shadow-sm' : 'text-muted-foreground hover:text-white'}`}
                            >
                                TYT
                            </button>
                            <button
                                onClick={() => setExamType('AYT')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${examType === 'AYT' ? 'bg-[hsl(var(--background))] shadow-sm' : 'text-muted-foreground hover:text-white'}`}
                            >
                                AYT
                            </button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    label="Exam Name (Optional)"
                                    placeholder="e.g. 3D Türkiye Geneli 1"
                                    value={formData.exam_name}
                                    onChange={e => setFormData({ ...formData, exam_name: e.target.value })}
                                />
                                <Input
                                    type="date"
                                    label="Date"
                                    value={formData.exam_date}
                                    onChange={e => setFormData({ ...formData, exam_date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
                                <h4 className="text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wider">
                                    {examType} Net Scores
                                </h4>
                                {examType === 'TYT' ? (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <Input type="number" min="0" max="40" step="0.25" label="Turkish (40)" value={formData.tyt_turkish} onChange={e => handleInputChange('tyt_turkish', e.target.value, 40)} />
                                        <Input type="number" min="0" max="20" step="0.25" label="Social (20)" value={formData.tyt_social} onChange={e => handleInputChange('tyt_social', e.target.value, 20)} />
                                        <Input type="number" min="0" max="40" step="0.25" label="Math (40)" value={formData.tyt_math} onChange={e => handleInputChange('tyt_math', e.target.value, 40)} />
                                        <Input type="number" min="0" max="20" step="0.25" label="Science (20)" value={formData.tyt_science} onChange={e => handleInputChange('tyt_science', e.target.value, 20)} />
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Math & Lit */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <Input type="number" min="0" max="40" step="0.25" label="Math (40)" value={formData.ayt_math} onChange={e => handleInputChange('ayt_math', e.target.value, 40)} />
                                            <Input type="number" min="0" max="24" step="0.25" label="Literature (24)" value={formData.ayt_literature} onChange={e => handleInputChange('ayt_literature', e.target.value, 24)} />
                                        </div>

                                        {/* Social-1 */}
                                        <div>
                                            <div className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Social-1</div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <Input type="number" min="0" max="10" step="0.25" label="History-1 (10)" value={formData.ayt_history_1} onChange={e => handleInputChange('ayt_history_1', e.target.value, 10)} />
                                                <Input type="number" min="0" max="6" step="0.25" label="Geography-1 (6)" value={formData.ayt_geography_1} onChange={e => handleInputChange('ayt_geography_1', e.target.value, 6)} />
                                            </div>
                                        </div>

                                        {/* Social-2 */}
                                        <div>
                                            <div className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Social-2</div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <Input type="number" min="0" max="11" step="0.25" label="History-2 (11)" value={formData.ayt_history_2} onChange={e => handleInputChange('ayt_history_2', e.target.value, 11)} />
                                                <Input type="number" min="0" max="11" step="0.25" label="Geography-2 (11)" value={formData.ayt_geography_2} onChange={e => handleInputChange('ayt_geography_2', e.target.value, 11)} />
                                                <Input type="number" min="0" max="12" step="0.25" label="Philosophy (12)" value={formData.ayt_philosophy} onChange={e => handleInputChange('ayt_philosophy', e.target.value, 12)} />
                                                <Input type="number" min="0" max="6" step="0.25" label="Religion (6)" value={formData.ayt_religion} onChange={e => handleInputChange('ayt_religion', e.target.value, 6)} />
                                            </div>
                                        </div>

                                        {/* Science */}
                                        <div>
                                            <div className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Science</div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <Input type="number" min="0" max="14" step="0.25" label="Physics (14)" value={formData.ayt_physics} onChange={e => handleInputChange('ayt_physics', e.target.value, 14)} />
                                                <Input type="number" min="0" max="13" step="0.25" label="Chemistry (13)" value={formData.ayt_chemistry} onChange={e => handleInputChange('ayt_chemistry', e.target.value, 13)} />
                                                <Input type="number" min="0" max="13" step="0.25" label="Biology (13)" value={formData.ayt_biology} onChange={e => handleInputChange('ayt_biology', e.target.value, 13)} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                                <Button type="submit">Save Result</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4">
                {trials.map((trial) => (
                    <Card key={trial.id} className="hover:border-[hsl(var(--primary))] transition-all">
                        <CardContent className="p-6">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${trial.exam_type === 'TYT' ? 'bg-blue-500/20 text-blue-500' : 'bg-purple-500/20 text-purple-500'}`}>
                                            {trial.exam_type}
                                        </span>
                                        <span className="text-sm text-muted flex items-center gap-1">
                                            <Calendar className="w-3 h-3" /> {new Date(trial.exam_date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-lg">{trial.exam_name || `${trial.exam_type} Trial`}</h3>

                                    <div className="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-sm text-muted-foreground">
                                        {trial.exam_type === 'TYT' ? (
                                            <>
                                                <span title="Turkish">TR: <b className="text-foreground">{trial.tyt_turkish || '-'}</b></span>
                                                <span title="Social">Soc: <b className="text-foreground">{trial.tyt_social || '-'}</b></span>
                                                <span title="Math">Mat: <b className="text-foreground">{trial.tyt_math || '-'}</b></span>
                                                <span title="Science">Sci: <b className="text-foreground">{trial.tyt_science || '-'}</b></span>
                                            </>
                                        ) : (
                                            <>
                                                <span title="Math">Mat: <b className="text-foreground">{trial.ayt_math || '-'}</b></span>
                                                <span title="Literature">Lit: <b className="text-foreground">{trial.ayt_literature || '-'}</b></span>
                                                <span title="Social-1">Soc1: <b className="text-foreground">{(trial.ayt_history_1 || 0) + (trial.ayt_geography_1 || 0)}</b></span>
                                                <span title="Social-2">Soc2: <b className="text-foreground">{(trial.ayt_history_2 || 0) + (trial.ayt_geography_2 || 0) + (trial.ayt_philosophy || 0) + (trial.ayt_religion || 0)}</b></span>
                                                <span title="Science">Sci: <b className="text-foreground">{(trial.ayt_physics || 0) + (trial.ayt_chemistry || 0) + (trial.ayt_biology || 0)}</b></span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                    <div className="text-right">
                                        <p className="text-xs text-muted uppercase tracking-wider">Total Net</p>
                                        <p className="text-3xl font-bold text-[hsl(var(--primary))]">{calculateTotal(trial)}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(trial)}
                                            className="text-slate-400 hover:text-indigo-600 transition-colors p-2"
                                            title="Edit Result"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(trial.id)}
                                            className="text-slate-400 hover:text-red-500 transition-colors p-2"
                                            title="Delete Result"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {!loading && trials.length === 0 && (
                    <div className="text-center py-12 text-muted">
                        No trial results added yet.
                    </div>
                )}
            </div>
        </div>
    )
}

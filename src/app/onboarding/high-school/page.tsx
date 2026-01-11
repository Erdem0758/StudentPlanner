'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function HighSchoolOnboardingPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [selectedGrade, setSelectedGrade] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedGrade) return

        setLoading(true)
        setError(null)

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser()

            if (!user) throw new Error('No user found')

            const { error } = await supabase
                .from('profiles')
                .update({
                    high_school_grade: selectedGrade,
                })
                .eq('id', user.id)

            if (error) throw error

            router.push('/dashboard')
            router.refresh()
        } catch (error: any) {
            console.error('Error updating profile:', error)
            setError(error.message || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    const grades = [9, 10, 11, 12]

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[hsl(var(--primary)/0.1)] rounded-full blur-[100px]" />
            </div>

            <div className="glass-panel w-full max-w-lg p-8 rounded-2xl animate-fade-in relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">High School Setup</h1>
                    <p className="text-muted">Which grade are you currently in?</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-2 gap-4">
                        {grades.map((grade) => (
                            <button
                                key={grade}
                                type="button"
                                onClick={() => setSelectedGrade(grade)}
                                className={`p-6 rounded-xl border transition-all text-center group
                            ${selectedGrade === grade
                                        ? 'bg-[hsl(var(--primary)/0.1)] border-[hsl(var(--primary))] text-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary))]'
                                        : 'bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--secondary)/0.5)]'
                                    }
                        `}
                            >
                                <span className="text-2xl font-bold">{grade}th</span>
                                <span className="block text-xs uppercase tracking-wider mt-1 opacity-70">Grade</span>
                            </button>
                        ))}
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        isLoading={loading}
                        disabled={!selectedGrade}
                    >
                        Start Planning
                    </Button>
                </form>
            </div>
        </div>
    )
}

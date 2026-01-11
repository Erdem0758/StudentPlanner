'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { GraduationCap, School, BookOpen, LucideIcon, ArrowLeft } from 'lucide-react'

type StudentType = 'university' | 'high_school' | 'mezun'

export default function OnboardingPage() {
    const router = useRouter()
    const supabase = createClient()
    const [step, setStep] = useState<'initial' | 'high_school_group' | 'university_group'>('initial')
    const [loading, setLoading] = useState(false)

    // Helper to allow partial profile updates (e.g. just degree)
    const updateProfile = async (updates: any) => {
        setLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user found')

            const { error, data } = await supabase
                .from('profiles')
                .update(updates)
                .eq('id', user.id)
                .select()

            if (error) {
                console.error('Supabase Update Error (Raw):', error)
                console.error('Supabase Update Error (Stringified):', JSON.stringify(error, null, 2))
                throw error
            }

            if (!data || data.length === 0) {
                console.warn('Update successful but no row returned. Profile might not exist.')
                // Fallback to upsert if update failed to find row
                const { error: upsertError } = await supabase
                    .from('profiles')
                    .upsert({ id: user.id, ...updates })

                if (upsertError) throw upsertError
            }

            return true
        } catch (error: any) {
            console.error('FULL Error Object:', JSON.stringify(error, null, 2))
            alert(`Error updating profile: ${error.message || 'Unknown error'}`)
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleInitialSelect = async (type: StudentType) => {
        if (type === 'university') {
            setStep('university_group')
        } else if (type === 'high_school') {
            setStep('high_school_group')
        } else {
            // Mezun / direct types
            const success = await updateProfile({ student_type: type })
            if (success) {
                router.push('/dashboard')
                router.refresh()
            }
        }
    }

    const handleUniversitySelect = async (degree: string) => {
        const success = await updateProfile({
            student_type: 'university',
            university_degree: degree
        })
        if (success) {
            router.push('/onboarding/university')
            router.refresh()
        }
    }

    const handleHighSchoolSelect = async (subtype: 'student' | 'graduated') => {
        // logic for HS subtypes if needed, mostly maps to student_type directly for now
        // But per previous logic:
        const type = subtype === 'student' ? 'high_school' : 'mezun'
        const success = await updateProfile({ student_type: type })
        if (success) {
            if (type === 'high_school') {
                router.push('/onboarding/high-school')
            } else {
                router.push('/dashboard')
            }
            router.refresh()
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            {/* Decorative background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[hsl(var(--primary)/0.1)] rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[hsl(var(--secondary)/0.1)] rounded-full blur-[100px]" />
            </div>

            <div className="max-w-4xl w-full z-10">
                <div className="text-center mb-12 relative">
                    {step !== 'initial' && (
                        <button
                            onClick={() => setStep('initial')}
                            className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-[hsl(var(--primary)/0.1)] text-muted-foreground hover:text-[hsl(var(--primary))] transition-colors"
                            aria-label="Go back"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                    )}
                    <h1 className="text-4xl font-bold mb-4">Welcome to Student Planner</h1>
                    <p className="text-xl text-muted">
                        {step === 'initial'
                            ? "Select your education level to get started."
                            : "Are you currently studying or preparing for exams?"}
                    </p>
                </div>

                {step === 'initial' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto animate-fade-in">
                        <SelectionCard
                            icon={GraduationCap}
                            title="University"
                            description="For undergraduate, master's, or PhD students."
                            onClick={() => handleInitialSelect('university')}
                            loading={loading}
                        />
                        <SelectionCard
                            icon={School}
                            title="High School"
                            description="For high school students or graduates preparing for university."
                            onClick={() => setStep('high_school_group')}
                            loading={loading}
                        />
                    </div>
                )}

                {step === 'university_group' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto animate-fade-in">
                        <SelectionCard
                            icon={GraduationCap}
                            title="Bachelor's"
                            description="4-year program."
                            onClick={() => handleUniversitySelect('Bachelor')}
                            loading={loading}
                        />
                        <SelectionCard
                            icon={BookOpen}
                            title="Associate"
                            description="2-year program."
                            onClick={() => handleUniversitySelect('Associate')}
                            loading={loading}
                        />
                        <SelectionCard
                            icon={GraduationCap}
                            title="Master's"
                            description="Graduate program."
                            onClick={() => handleUniversitySelect('Master')}
                            loading={loading}
                        />
                        <div className="md:col-span-3 text-center mt-4">
                            <button
                                onClick={() => setStep('initial')}
                                className="text-sm text-muted hover:text-[hsl(var(--primary))] underline"
                            >
                                ← Back to options
                            </button>
                        </div>
                    </div>
                )}

                {step === 'high_school_group' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto animate-fade-in">
                        <SelectionCard
                            icon={School}
                            title="High School Student"
                            description="I am currently attending high school classes."
                            onClick={() => handleHighSchoolSelect('student')}
                            loading={loading}
                        />
                        <SelectionCard
                            icon={BookOpen}
                            title="Graduated"
                            description="I have graduated and am preparing for university exams (YKS)."
                            onClick={() => handleHighSchoolSelect('graduated')}
                            loading={loading}
                        />
                        <div className="md:col-span-2 text-center mt-4">
                            <button
                                onClick={() => setStep('initial')}
                                className="text-sm text-muted hover:text-[hsl(var(--primary))] underline"
                            >
                                ← Back to options
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

function SelectionCard({
    icon: Icon,
    title,
    description,
    onClick,
    loading,
}: {
    icon: LucideIcon
    title: string
    description: string
    onClick: () => void
    loading: boolean
}) {
    return (
        <button
            onClick={onClick}
            disabled={loading}
            className="text-left group relative bg-[hsl(var(--card))] border border-[hsl(var(--border))] p-8 rounded-2xl transition-all hover:-translate-y-1 hover:border-[hsl(var(--primary))] hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
        >
            <div className="mb-4 w-12 h-12 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center text-[hsl(var(--primary))] group-hover:bg-[hsl(var(--primary))] group-hover:text-white transition-colors">
                <Icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-slate-600 text-sm">{description}</p>
        </button>
    )
}

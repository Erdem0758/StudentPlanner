'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function UniversityOnboardingPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        degree: 'bachelor',
        department: '',
        year: '',
    })
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser()

            if (!user) throw new Error('No user found')

            // Fetch existing profile to get degree if needed (or we assume it was set)
            // But here we rely on the state from previous step which is already saved in DB
            // We just update the other fields. But we should be careful not to overwrite degree with default 'bachelor'
            // So we'll fetch existing first or just update specific fields.

            const { error } = await supabase
                .from('profiles')
                .update({
                    university_department: formData.department,
                    university_year: formData.year,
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

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[hsl(var(--primary)/0.1)] rounded-full blur-[100px]" />
            </div>

            <div className="glass-panel w-full max-w-lg p-8 rounded-2xl animate-fade-in relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">University Setup</h1>
                    <p className="text-muted">Tell us a bit more about your academic journey.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Degree is already selected, so we don't show it */}

                    {/* Department */}
                    <Input
                        label="Department / Major"
                        placeholder="e.g. Computer Science, Psychology"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        required
                    />

                    {/* Year */}
                    <Input
                        label="Current Year"
                        placeholder="e.g. Prep, 1, 2, Senior"
                        value={formData.year}
                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                        required
                    />

                    {error && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                            {error}
                        </div>
                    )}

                    <Button type="submit" className="w-full" isLoading={loading}>
                        Complete Setup
                    </Button>
                </form>
            </div>
        </div>
    )
}

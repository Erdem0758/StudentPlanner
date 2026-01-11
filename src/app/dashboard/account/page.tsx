'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogOut, User, Mail, GraduationCap } from 'lucide-react'

export default function AccountPage() {
    const supabase = createClient()
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [profile, setProfile] = useState<any>(null)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }
            setUser(user)

            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()

            setProfile(profile)
            setLoading(false)
        }
        fetchData()
    }, [])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/')
        router.refresh()
    }

    if (loading) return <div className="p-8">Loading...</div>

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>

            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5 text-indigo-600" />
                        Personal Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="font-semibold text-slate-900">{user?.email}</p>
                            <p className="text-sm text-slate-500">Account ID: {user?.id.slice(0, 8)}...</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                <Mail className="w-4 h-4" /> Email
                            </label>
                            <p className="text-slate-900 font-medium">{user?.email}</p>
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                <GraduationCap className="w-4 h-4" /> Student Type
                            </label>
                            <p className="text-slate-900 font-medium capitalize">
                                {profile?.student_type?.replace('_', ' ') || 'Not set'}
                            </p>
                        </div>
                        {profile?.student_type === 'high_school' && (
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-500">Grade</label>
                                <p className="text-slate-900 font-medium">{profile?.high_school_grade || '-'}. Grade</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-sm border-red-100">
                <CardHeader>
                    <CardTitle className="text-red-900 flex items-center gap-2">
                        Account Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-500 mb-4 text-sm">Sign out of your account on this device.</p>
                    <Button variant="destructive" onClick={handleSignOut} className="flex items-center gap-2">
                        <LogOut className="w-4 h-4" /> Sign Out
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}

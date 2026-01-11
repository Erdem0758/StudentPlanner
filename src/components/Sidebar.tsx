'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, BookOpen, Timer, GraduationCap, Target, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Subjects', href: '/dashboard/subjects', icon: BookOpen },
    { name: 'Study Sessions', href: '/dashboard/study-sessions', icon: Timer },
    { name: 'Trial Results', href: '/dashboard/trials', icon: Target },
    { name: 'Goals', href: '/dashboard/goals', icon: Trophy },
]

interface Profile {
    student_type: 'university' | 'high_school' | 'mezun'
    high_school_grade?: number | null
    full_name?: string | null
}

export function Sidebar({ profile, email }: { profile: Profile | null, email?: string }) {
    const pathname = usePathname()

    const filteredNavigation = navigation.filter(item => {
        if (!profile) return false
        if (item.name === 'Trial Results') {
            if (profile.student_type === 'university') return false
            if (profile.student_type === 'high_school' && (profile.high_school_grade === 9 || profile.high_school_grade === 10)) return false
            if (profile.student_type === 'high_school' && (profile.high_school_grade === 11 || profile.high_school_grade === 12)) return true
            if (profile.student_type === 'mezun') return true
            return false
        }
        return true
    })

    const initial = email?.charAt(0)?.toUpperCase() || profile?.full_name?.charAt(0)?.toUpperCase() || 'U'

    return (
        <div className="flex flex-col h-screen w-64 border-r border-slate-200 bg-white fixed top-0 left-0 z-30">
            {/* Logo Section */}
            <div className="p-8 pb-10">
                <Link href="/dashboard" className="flex items-center gap-2 font-bold text-2xl tracking-tight text-slate-900">
                    <span className="text-indigo-600">Student</span>Planner
                </Link>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-4 space-y-2">
                {filteredNavigation.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-4 px-4 py-3.5 rounded-xl text-[15px] font-medium transition-all duration-200",
                                isActive
                                    ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200/50"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                            )}
                        >
                            <Icon
                                className={cn(
                                    "h-5 w-5 transition-colors",
                                    isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                                )}
                            />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            <Link href="/dashboard/account" className="block p-4 border-t border-slate-100 mt-auto hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm ring-2 ring-white shadow-sm group-hover:ring-indigo-100 transition-all">
                        {initial}
                    </div>
                    <div>
                        <p className="font-semibold text-sm text-slate-900 group-hover:text-indigo-700 transition-colors">My Account</p>
                        <p className="text-xs text-slate-500 font-medium">Free Plan</p>
                    </div>
                </div>
            </Link>
        </div>
    )
}

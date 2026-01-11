import { Sidebar } from '@/components/Sidebar'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile?.student_type) {
        redirect('/onboarding')
    }

    return (
        <div className="flex min-h-screen bg-[#f8fafc]">
            {/* Fixed Sidebar */}
            <div className="w-64 flex-shrink-0 bg-white border-r border-slate-200 min-h-screen">
                <Sidebar profile={profile} email={user.email} />
            </div>

            {/* Main Content Area */}
            <main className="flex-1 p-10 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}

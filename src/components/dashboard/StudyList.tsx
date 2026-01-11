import { Clock } from 'lucide-react'

interface Session {
    id: string
    subject: { name: string; color: string | null }
    duration_minutes: number
    created_at: string
}

export function StudyList({ sessions }: { sessions: Session[] }) {
    return (
        <div className="glass-panel p-6 rounded-xl h-full">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted" />
                Today's Sessions
            </h3>

            {sessions.length === 0 ? (
                <p className="text-muted text-sm text-center py-8">No study sessions recorded today.</p>
            ) : (
                <div className="space-y-4">
                    {sessions.map((session) => (
                        <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-[hsl(var(--background)/0.5)] border border-[hsl(var(--border))]">
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-2 h-8 rounded-full bg-[hsl(var(--primary))]"
                                    style={{ backgroundColor: session.subject.color || undefined }}
                                />
                                <div>
                                    <p className="font-medium text-sm">{session.subject.name}</p>
                                    <p className="text-xs text-muted">
                                        {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                            <span className="font-mono font-bold text-sm">
                                {session.duration_minutes}m
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

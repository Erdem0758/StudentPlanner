'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Subject {
    id: string
    name: string
    color: string | null
}

export default function SubjectsPage() {
    const supabase = createClient()
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [loading, setLoading] = useState(true)
    const [newSubject, setNewSubject] = useState({ name: '' })
    const [isAdding, setIsAdding] = useState(false)

    useEffect(() => {
        fetchSubjects()
    }, [])

    const fetchSubjects = async () => {
        try {
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setSubjects(data || [])
        } catch (error) {
            console.error('Error fetching subjects:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddSubject = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newSubject.name) return

        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                console.error('Add Subject: No user found')
                alert('You must be logged in to add a subject.')
                return
            }

            console.log('Adding subject for user:', user.id)

            const { data, error } = await supabase
                .from('subjects')
                .insert([
                    {
                        user_id: user.id,
                        name: newSubject.name,
                        color: '#6F5AF6'
                    }
                ])
                .select()
                .single()

            if (error) {
                console.error('Supabase Error:', error)
                throw error
            }

            setSubjects([data, ...subjects])
            setNewSubject({ name: '' })
            setIsAdding(false)
        } catch (error: any) {
            console.error('Error adding subject:', error)
            alert(`Failed to add subject: ${error.message || error.details || 'Unknown error'}`)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this subject?')) return

        try {
            const { error } = await supabase
                .from('subjects')
                .delete()
                .eq('id', id)

            if (error) throw error
            setSubjects(subjects.filter(s => s.id !== id))
        } catch (error) {
            console.error('Error deleting subject:', error)
            alert('Failed to delete subject')
        }
    }

    return (
        <div className="container py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Subjects</h1>
                    <p className="text-muted">Manage your courses and classes.</p>
                </div>
                <Button onClick={() => setIsAdding(!isAdding)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Subject
                </Button>
            </div>

            {isAdding && (
                <Card className="mb-8 border-[hsl(var(--primary))]">
                    <CardHeader>
                        <CardTitle className="text-lg">New Subject</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddSubject} className="flex gap-4 items-end">
                            <div className="flex-1">
                                <Input
                                    placeholder="Subject Name (e.g. Calculus)"
                                    value={newSubject.name}
                                    onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                                    required
                                />
                            </div>
                            <Button type="submit">Save</Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {loading ? (
                <div className="text-center py-12 text-muted">Loading subjects...</div>
            ) : subjects.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-[hsl(var(--border))] rounded-xl">
                    <h3 className="text-lg font-medium mb-2">No subjects yet</h3>
                    <p className="text-muted mb-4">Add your first course to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map((subject) => (
                        <Card key={subject.id} className="group relative overflow-hidden transition-all hover:border-[hsl(var(--primary))]">
                            <div className="absolute top-0 left-0 w-1 h-full bg-[hsl(var(--primary))]" style={{ backgroundColor: subject.color || undefined }} />
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle>{subject.name}</CardTitle>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(subject.id)}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:bg-red-400/10 rounded-md transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}

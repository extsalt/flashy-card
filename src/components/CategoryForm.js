'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Save } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function CategoryForm({ onClose, onSave }) {
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!name.trim()) return

        setLoading(true)
        setError(null)

        const { data, error: supabaseError } = await supabase
            .from('categories')
            .insert([{ name: name.trim() }])
            .select()
            .single()

        if (supabaseError) {
            console.error('Error creating category:', supabaseError)
            setError(supabaseError.message)
            setLoading(false)
            return
        }

        onSave(data)
        setLoading(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-md bg-white border border-gray-200 overflow-hidden shadow-2xl"
            >
                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-brand-purple">
                    <h3 className="text-lg font-bold text-white">
                        Create New Category
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 transition-colors">
                        <X className="w-5 h-5 text-white/60" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-brand-purple">Category Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-white border border-gray-200 px-3 py-2 text-brand-purple focus:outline-none focus:border-accent text-sm shadow-sm"
                            placeholder="e.g., History, Science, React..."
                            autoFocus
                        />
                        {error && <p className="text-xs text-red-500">{error}</p>}
                    </div>

                    <div className="pt-4 flex gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-200 hover:bg-gray-50 text-brand-purple font-medium transition-all text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !name.trim()}
                            className="flex-1 px-4 py-2 bg-accent hover:opacity-90 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-accent/20"
                        >
                            <Save className="w-4 h-4" />
                            {loading ? 'Creating...' : 'Create Category'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    )
}

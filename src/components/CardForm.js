'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Save, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function CardForm({ onClose, onSave, categories, initialData = null }) {
    const [question, setQuestion] = useState(initialData?.question || '')
    const [answer, setAnswer] = useState(initialData?.answer || '')
    const [categoryId, setCategoryId] = useState(initialData?.category_id || '')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        onSave({
            question,
            answer,
            category_id: categoryId || null
        })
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
                className="w-full max-w-xl bg-white border border-gray-200 overflow-hidden shadow-2xl"
            >
                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-brand-purple">
                    <h3 className="text-lg font-bold text-white">
                        {initialData ? 'Edit Card' : 'Create New Card'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 transition-colors">
                        <X className="w-5 h-5 text-white/60" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-brand-purple">Category</label>
                        <div className="flex gap-2">
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="flex-1 bg-white border border-gray-200 px-3 py-2 text-brand-purple focus:outline-none focus:border-accent text-sm shadow-sm"
                            >
                                <option value="">No Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-brand-purple">Question</label>
                        <textarea
                            required
                            rows={3}
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            className="w-full bg-white border border-gray-200 px-3 py-2 text-brand-purple focus:outline-none focus:border-accent resize-none text-sm shadow-sm"
                            placeholder="What do you want to learn?"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-brand-purple">Answer</label>
                        <textarea
                            required
                            rows={3}
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            className="w-full bg-white border border-gray-200 px-3 py-2 text-brand-purple focus:outline-none focus:border-accent resize-none text-sm shadow-sm"
                            placeholder="The correct info..."
                        />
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
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-accent hover:opacity-90 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-accent/20"
                        >
                            <Save className="w-4 h-4" />
                            {initialData ? 'Update Card' : 'Save Card'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    )
}

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, X, RotateCw } from 'lucide-react'
import { playFlip, playSuccess, playAction } from '@/lib/audio'

export default function Flashcard({ card, onScore }) {
    const [isFlipped, setIsFlipped] = useState(false)

    const handleKnown = (e) => {
        e.stopPropagation()
        onScore(card.id, 'correct')
        playSuccess()
    }

    const handleUnknown = (e) => {
        e.stopPropagation()
        setIsFlipped(true)
        playFlip()
    }

    const handleProceed = (e) => {
        e.stopPropagation()
        onScore(card.id, 'wrong')
        playAction()
    }

    return (
        <div className="perspective-1000 w-full h-[400px] group">
            <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full h-full"
            >
                {/* Front Side */}
                <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 bg-white border border-gray-200 p-8 flex flex-col items-center justify-center text-center shadow-lg"
                >
                    <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-accent opacity-50">Question</span>
                    <h3 className="text-2xl md:text-3xl font-medium text-brand-purple leading-relaxed">
                        {card.question}
                    </h3>

                    <div className="absolute bottom-8 flex gap-3">
                        <button
                            onClick={handleUnknown}
                            className="flex items-center gap-2 px-6 py-2 border border-brand-purple/20 bg-brand-purple/5 hover:bg-brand-purple/10 text-brand-purple transition-all text-sm font-medium"
                        >
                            <X className="w-4 h-4" />
                            I do not know this
                        </button>
                        <button
                            onClick={handleKnown}
                            className="flex items-center gap-2 px-6 py-2 bg-brand-teal hover:opacity-90 text-white transition-all font-bold text-sm shadow-lg shadow-brand-teal/20"
                        >
                            <Check className="w-4 h-4" />
                            I know this
                        </button>
                    </div>
                </div>

                {/* Back Side */}
                <div
                    style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)'
                    }}
                    className="absolute inset-0 bg-brand-purple border border-brand-purple p-8 flex flex-col items-center justify-center text-center shadow-xl"
                >
                    <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-white/40">Answer</span>
                    <p className="text-xl md:text-2xl text-white leading-relaxed overflow-y-auto max-h-[200px]">
                        {card.answer}
                    </p>

                    <div className="absolute bottom-8">
                        <button
                            onClick={handleProceed}
                            className="flex items-center gap-2 px-8 py-2 bg-white hover:bg-gray-50 text-brand-purple transition-all font-bold text-sm shadow-xl"
                        >
                            Next Card
                            <RotateCw className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.div>

            <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
        </div>
    )
}

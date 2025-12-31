'use client'

import { Plus, BookOpen, Layers, Play, ChevronLeft, ChevronRight, Trash2, Volume2, VolumeX } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import Flashcard from '@/components/Flashcard'
import CardForm from '@/components/CardForm'
import CategoryForm from '@/components/CategoryForm'

export default function Home() {
  const [cards, setCards] = useState([])
  const [categories, setCategories] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [reviewQueue, setReviewQueue] = useState([])
  const [sessionMasteredCount, setSessionMasteredCount] = useState(0)
  const [initialQueueSize, setInitialQueueSize] = useState(0)
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    const savedMuted = localStorage.getItem('flashy_muted') === 'true'
    setIsMuted(savedMuted)
  }, [])

  const toggleMute = () => {
    const newMuted = !isMuted
    setIsMuted(newMuted)
    localStorage.setItem('flashy_muted', String(newMuted))
  }

  const fetchData = useCallback(async () => {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)

    const [cardsRes, catsRes] = await Promise.all([
      supabase.from('cards').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name')
    ])

    if (!cardsRes.error) setCards(cardsRes.data || [])
    if (!catsRes.error) setCategories(catsRes.data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSaveCard = async (cardData) => {
    if (!supabase) return

    const { error } = await supabase
      .from('cards')
      .insert([cardData])

    if (!error) {
      setIsFormOpen(false)
      fetchData()
    }
  }

  const handleSaveCategory = async () => {
    setIsCategoryFormOpen(false)
    fetchData()
  }

  const handleDeleteCard = async (id) => {
    if (!confirm('Are you sure you want to delete this card?')) return
    if (!supabase) return

    const { error } = await supabase.from('cards').delete().eq('id', id)
    if (!error) fetchData()
  }

  const handleScore = async (id, status) => {
    const card = cards.find(c => c.id === id)
    const update = status === 'correct'
      ? { correct_count: (card.correct_count || 0) + 1 }
      : { wrong_count: (card.wrong_count || 0) + 1 }

    if (supabase) {
      await supabase
        .from('cards')
        .update({ ...update, last_reviewed: new Date().toISOString() })
        .eq('id', id)
    }

    if (isReviewMode) {
      if (status === 'correct') {
        setSessionMasteredCount(prev => prev + 1)
        setReviewQueue(prev => prev.slice(1))
      } else {
        // Re-queue the card at the end
        setReviewQueue(prev => {
          const [current, ...rest] = prev
          return [...rest, current]
        })
      }
      fetchData()
    } else {
      fetchData()
    }
  }

  const filteredCards = activeTab === 'all'
    ? cards
    : cards.filter(c => c.category_id === activeTab)

  if (isReviewMode && reviewQueue.length > 0) {
    const currentCard = reviewQueue[0]
    return (
      <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center relative">
        <button
          onClick={() => {
            setIsReviewMode(false)
            setReviewQueue([])
          }}
          className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 hover:text-brand-purple transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Exit Review
        </button>

        <div className="w-full max-w-2xl space-y-8">
          <div className="flex items-center justify-between text-sm text-gray-400 font-mono">
            <span>MASTERED {sessionMasteredCount} OF {initialQueueSize}</span>
            <div className="flex gap-1">
              <div className="h-1 w-full bg-gray-100 min-w-[200px] relative overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-accent transition-all duration-500"
                  style={{ width: `${(sessionMasteredCount / initialQueueSize) * 100}%` }}
                />
              </div>
            </div>
            <span>{reviewQueue.length} REMAINING</span>
          </div>

          <Flashcard card={currentCard} onScore={handleScore} key={currentCard.id} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-brand-purple">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-brand-purple">
            Flashy
          </h1>
        </div>
        <button
          onClick={toggleMute}
          className="p-2 hover:bg-gray-100 transition-colors text-brand-purple rounded-full"
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 flex flex-col gap-6">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-brand-purple">Your Deck</h2>
            <p className="text-gray-500 flex items-center gap-2 text-sm mt-1">
              <Layers className="w-4 h-4" />
              {cards.length} cards across {categories.length} categories
            </p>
          </div>

          <div className="flex gap-2">
            {filteredCards.length > 0 && (
              <button
                onClick={() => {
                  const queue = [...filteredCards]
                  setReviewQueue(queue)
                  setInitialQueueSize(queue.length)
                  setSessionMasteredCount(0)
                  setIsReviewMode(true)
                }}
                className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 transition-all text-brand-purple text-sm font-medium border border-gray-200 shadow-sm"
              >
                <Play className="w-4 h-4 fill-brand-purple text-brand-purple" />
                Start Review
              </button>
            )}
            <button
              onClick={() => setIsCategoryFormOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 transition-all text-brand-purple text-sm font-bold border border-gray-200 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Category
            </button>
            <button
              onClick={() => {
                fetchData() // Refresh categories before opening form
                setIsFormOpen(true)
              }}
              className="flex items-center gap-2 px-6 py-2 bg-accent hover:opacity-90 transition-all text-white text-sm font-bold shadow-md shadow-accent/20"
            >
              <Plus className="w-4 h-4" />
              New Card
            </button>
          </div>
        </header>

        {/* Categories Tabs */}
        <section className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-1.5 text-xs font-bold transition-all whitespace-nowrap shadow-sm ${activeTab === 'all'
              ? 'bg-brand-purple text-white'
              : 'bg-white text-gray-600 hover:text-brand-purple border border-gray-200'
              }`}
          >
            All Cards
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-1.5 text-xs font-bold transition-all whitespace-nowrap shadow-sm ${activeTab === cat.id
                ? 'bg-accent text-white'
                : 'bg-white text-gray-600 hover:text-accent border border-gray-200'
                }`}
            >
              {cat.name}
            </button>
          ))}
        </section>

        {/* Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {loading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="h-[200px] bg-[#111] animate-pulse border border-[#222]" />
            ))
          ) : filteredCards.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {filteredCards.map((card, index) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative h-[200px] bg-white border border-gray-200 p-4 flex flex-col justify-between hover:border-accent/50 transition-all cursor-default overflow-hidden shadow-sm hover:shadow-md"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDeleteCard(card.id)}
                      className="p-1 hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-mono text-accent/60 uppercase tracking-widest">
                      {categories.find(c => c.id === card.category_id)?.name || 'Uncategorized'}
                    </div>
                    <h3 className="text-lg font-medium text-brand-purple line-clamp-3 leading-snug">
                      {card.question}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex gap-3">
                      <div className="flex items-center gap-1.5" title="Correct answers">
                        <div className="w-2 h-2 bg-green-500" />
                        <span className="text-xs font-mono text-gray-500">{card.correct_count || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title="Wrong answers">
                        <div className="w-2 h-2 bg-red-500" />
                        <span className="text-xs font-mono text-gray-500">{card.wrong_count || 0}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCards([card])
                        setIsReviewMode(true)
                      }}
                      className="text-gray-400 hover:text-accent transition-colors"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full h-[300px] bg-gray-50 border border-dashed border-gray-200 flex flex-col items-center justify-center gap-4 text-gray-500"
            >
              <div className="p-4 bg-white border border-gray-100 shadow-sm">
                <Layers className="w-12 h-12 opacity-20 text-brand-purple" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium text-brand-purple">No cards found</p>
                <p className="text-sm">Create your first card to start learning</p>
              </div>
              <button
                onClick={() => setIsFormOpen(true)}
                className="mt-2 px-4 py-2 bg-white hover:bg-gray-50 text-brand-purple text-sm font-bold transition-all border border-gray-200 shadow-sm"
              >
                Create Card
              </button>
            </motion.div>
          )}
        </section>
      </main>

      {/* Form Modals */}
      {isFormOpen && (
        <CardForm
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveCard}
          categories={categories}
        />
      )}
      {isCategoryFormOpen && (
        <CategoryForm
          onClose={() => setIsCategoryFormOpen(false)}
          onSave={handleSaveCategory}
        />
      )}
    </div>
  )
}

'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext({
    user: null,
    session: null,
    loading: true,
    signOut: () => { },
})

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const setData = async () => {
            if (!supabase) {
                setLoading(false)
                return
            }
            const { data: { session }, error } = await supabase.auth.getSession()
            if (error) console.error('Error fetching session:', error)
            setSession(session)
            setUser(session?.user ?? null)
            setLoading(false)
        }

        setData()

        if (supabase) {
            const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
                setSession(session)
                setUser(session?.user ?? null)
                setLoading(false)
            })

            return () => {
                subscription?.unsubscribe()
            }
        }
    }, [])

    const signOut = async () => {
        if (supabase) await supabase.auth.signOut()
    }

    const value = {
        user,
        session,
        loading,
        signOut,
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

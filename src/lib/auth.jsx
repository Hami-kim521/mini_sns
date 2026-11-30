import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = 확인 중
  const [profile, setProfile] = useState(null)
  const [profileError, setProfileError] = useState(false)
  const userId = session?.user?.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  // 로그인하면 프로필을 가져옵니다. (없으면 DB 함수가 만들어 줍니다)
  const refreshProfile = useCallback(async () => {
    const { data, error } = await supabase.rpc('ab_ensure_profile')
    setProfileError(Boolean(error))
    if (!error) setProfile(data)
  }, [])

  useEffect(() => {
    setProfile(null)
    setProfileError(false)
    if (userId) refreshProfile()
  }, [userId, refreshProfile])

  const value = useMemo(() => ({
    loading: session === undefined || Boolean(session && !profile && !profileError),
    session,
    profile: session ? profile : null,
    refreshProfile,
  }), [session, profile, profileError, refreshProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

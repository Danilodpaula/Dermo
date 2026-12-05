import { useCallback, useEffect, useRef, useState } from 'react'
import { ambientTrack } from '@/music'

const MUSIC_PREFERENCE_KEY = 'dermo:music-enabled'

function readStoredMusicPreference() {
  if (typeof window === 'undefined') {
    return true
  }

  const storedValue = window.localStorage.getItem(MUSIC_PREFERENCE_KEY)

  if (storedValue === null) {
    return true
  }

  return storedValue === 'true'
}

export function useAmbientMusic(shouldPlay: boolean) {
  const [isMusicEnabled, setIsMusicEnabled] = useState(readStoredMusicPreference)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!ambientTrack) {
      return
    }

    const audio = new Audio(ambientTrack)

    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0.35

    audioRef.current = audio

    return () => {
      audio.pause()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(MUSIC_PREFERENCE_KEY, String(isMusicEnabled))
  }, [isMusicEnabled])

  useEffect(() => {
    const audio = audioRef.current

    if (!audio) {
      return
    }

    if (!isMusicEnabled || !shouldPlay) {
      audio.pause()
      return
    }

    void audio.play().catch(() => {
      // Playback can be blocked until the user interacts with the page.
    })
  }, [isMusicEnabled, shouldPlay])

  const toggleMusic = useCallback(() => {
    setIsMusicEnabled((currentValue) => !currentValue)
  }, [])

  return {
    isMusicEnabled,
    setMusicEnabled: setIsMusicEnabled,
    toggleMusic,
  }
}

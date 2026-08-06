import { useSyncExternalStore } from 'react'

type AnimationTickerStore = {
  intervalId: number | null
  listeners: Set<() => void>
  tick: number
}

const animationTickerStores = new Map<number, AnimationTickerStore>()

function getAnimationTickerStore(intervalMs: number) {
  const existingStore = animationTickerStores.get(intervalMs)

  if (existingStore) {
    return existingStore
  }

  const nextStore: AnimationTickerStore = {
    intervalId: null,
    listeners: new Set(),
    tick: 0,
  }

  animationTickerStores.set(intervalMs, nextStore)

  return nextStore
}

function subscribeToAnimationTicker(intervalMs: number, listener: () => void) {
  const store = getAnimationTickerStore(intervalMs)

  store.listeners.add(listener)

  if (store.intervalId === null) {
    store.intervalId = window.setInterval(() => {
      store.tick += 1

      for (const currentListener of store.listeners) {
        currentListener()
      }
    }, intervalMs)
  }

  return () => {
    store.listeners.delete(listener)

    if (store.listeners.size === 0 && store.intervalId !== null) {
      window.clearInterval(store.intervalId)
      store.intervalId = null
      store.tick = 0
    }
  }
}

function getAnimationTickerSnapshot(intervalMs: number) {
  return getAnimationTickerStore(intervalMs).tick
}

export function useAnimationTicker(intervalMs: number, isRunning: boolean) {
  return useSyncExternalStore(
    isRunning ? (listener) => subscribeToAnimationTicker(intervalMs, listener) : () => () => {},
    () => (isRunning ? getAnimationTickerSnapshot(intervalMs) : 0),
    () => 0,
  )
}

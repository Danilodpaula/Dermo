import { useEffect, useMemo, useState } from 'react'
import {
  getCachedAnimatedAssetFrames,
  loadAnimatedAssetFrames,
  type LoadedAnimatedAssetFrames,
} from './registry'
import { useAnimationTicker } from './useAnimationTicker'

export type UseAnimatedAssetParams = {
  asset: string
  intervalMs?: number
  isPlaying?: boolean
}

export function useAnimatedAsset({
  asset,
  intervalMs = 150,
  isPlaying = true,
}: UseAnimatedAssetParams) {
  const cachedFrames = getCachedAnimatedAssetFrames(asset)

  const [loadedFramesState, setLoadedFramesState] = useState<{
    asset: string
    frames: LoadedAnimatedAssetFrames | null
  }>({
    asset,
    frames: cachedFrames ?? null,
  })

  const orderedFrames = useMemo(
    () => (loadedFramesState.asset === asset ? loadedFramesState.frames : cachedFrames) ?? null,
    [asset, cachedFrames, loadedFramesState.asset, loadedFramesState.frames],
  )
  const tick = useAnimationTicker(intervalMs, isPlaying && Boolean(orderedFrames))
  const frameIndex = orderedFrames ? tick % orderedFrames.length : 0

  useEffect(() => {
    if (cachedFrames) {
      return
    }

    let isMounted = true

    void loadAnimatedAssetFrames(asset).then((nextFrames) => {
      if (!isMounted) {
        return
      }

      setLoadedFramesState({
        asset,
        frames: nextFrames,
      })
    })

    return () => {
      isMounted = false
    }
  }, [asset, cachedFrames])

  return {
    frameIndex,
    frames: orderedFrames ?? [],
    isLoaded: Boolean(orderedFrames),
    markup: orderedFrames?.[frameIndex] ?? '',
  }
}

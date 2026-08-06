export type AnimatedAssetFrameName =
  | 'Padrão.svg'
  | 'variante-1.svg'
  | 'variante-2.svg'
  | 'variante-3.svg'

export type AnimatedAssetFrames = {
  default: string
  variant1: string
  variant2: string
  variant3: string
}

export type LoadedAnimatedAssetFrames = readonly [string, string, string, string]

type AnimatedAssetFrameLoader = () => Promise<string>

export type AnimatedAssetFrameLoaders = {
  default: AnimatedAssetFrameLoader
  variant1: AnimatedAssetFrameLoader
  variant2: AnimatedAssetFrameLoader
  variant3: AnimatedAssetFrameLoader
}

type PartialAnimatedAssetFrameLoaders = Partial<AnimatedAssetFrameLoaders>

const frameNameMap: Record<AnimatedAssetFrameName, keyof AnimatedAssetFrames> = {
  'Padrão.svg': 'default',
  'variante-1.svg': 'variant1',
  'variante-2.svg': 'variant2',
  'variante-3.svg': 'variant3',
}

const svgModules = import.meta.glob<string>('../../assets/**/*.svg', {
  import: 'default',
})

function isAnimatedAssetFrameName(fileName: string): fileName is AnimatedAssetFrameName {
  return fileName in frameNameMap
}

function createAnimatedAssetRegistry() {
  const assets: Record<string, PartialAnimatedAssetFrameLoaders> = {}

  for (const [modulePath, loadSvgUrl] of Object.entries(svgModules)) {
    const segments = modulePath.split('/')
    const fileName = segments.at(-1)
    const assetName = segments.at(-2)
    const categoryName = segments.at(-3)

    if (!fileName || !assetName || !categoryName || !isAnimatedAssetFrameName(fileName)) {
      continue
    }

    const assetKey = `${categoryName}/${assetName}`
    const frameKey = frameNameMap[fileName]

    assets[assetKey] ??= {}
    assets[assetKey][frameKey] = async () => {
      const assetUrl = await loadSvgUrl()
      const response = await fetch(assetUrl)

      if (!response.ok) {
        throw new Error(`Animated asset "${assetKey}" failed to load frame "${fileName}".`)
      }

      return response.text()
    }
  }

  return Object.entries(assets).reduce<Record<string, AnimatedAssetFrameLoaders>>(
    (registry, [assetKey, frames]) => {
      const { default: defaultFrame, variant1, variant2, variant3 } = frames

      if (!defaultFrame || !variant1 || !variant2 || !variant3) {
        throw new Error(`Animated asset "${assetKey}" is missing one or more SVG frames.`)
      }

      registry[assetKey] = {
        default: defaultFrame,
        variant1,
        variant2,
        variant3,
      }

      return registry
    },
    {},
  )
}

export const animatedAssetRegistry = createAnimatedAssetRegistry()

export const animatedAssetNames = Object.keys(animatedAssetRegistry).sort((left, right) =>
  left.localeCompare(right),
)

const animatedAssetFrameCache = new Map<string, Promise<LoadedAnimatedAssetFrames>>()
const resolvedAnimatedAssetFrameCache = new Map<string, LoadedAnimatedAssetFrames>()

export function getCachedAnimatedAssetFrames(asset: string) {
  return resolvedAnimatedAssetFrameCache.get(asset)
}

export function loadAnimatedAssetFrames(asset: string) {
  const cachedFrames = resolvedAnimatedAssetFrameCache.get(asset)

  if (cachedFrames) {
    return Promise.resolve(cachedFrames)
  }

  const cachedPromise = animatedAssetFrameCache.get(asset)

  if (cachedPromise) {
    return cachedPromise
  }

  const frameLoaders = animatedAssetRegistry[asset]

  if (!frameLoaders) {
    throw new Error(`Animated asset "${asset}" was not found in the registry.`)
  }

  const framePromise = Promise.all([
    frameLoaders.default(),
    frameLoaders.variant1(),
    frameLoaders.variant2(),
    frameLoaders.variant3(),
  ])
    .then((frames) => {
      const resolvedFrames = frames as LoadedAnimatedAssetFrames

      resolvedAnimatedAssetFrameCache.set(asset, resolvedFrames)

      return resolvedFrames
    })
    .catch((error) => {
      animatedAssetFrameCache.delete(asset)
      throw error
    })

  animatedAssetFrameCache.set(asset, framePromise)

  return framePromise
}

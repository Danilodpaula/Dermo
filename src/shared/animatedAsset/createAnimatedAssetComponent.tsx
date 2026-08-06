import type { ComponentType } from 'react'
import { AnimatedAsset, type AnimatedAssetProps } from './AnimatedAsset'

export type AnimatedAssetComponentProps = Omit<AnimatedAssetProps, 'asset'>

function toDisplayName(asset: string) {
  return asset
    .split('/')
    .flatMap((segment) => segment.split('-'))
    .map((segment) =>
      segment
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, ''),
    )
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join('')
}

export function createAnimatedAssetComponent(asset: string): ComponentType<AnimatedAssetComponentProps> {
  function AssetComponent(props: AnimatedAssetComponentProps) {
    return <AnimatedAsset asset={asset} {...props} />
  }

  AssetComponent.displayName = toDisplayName(asset)

  return AssetComponent
}

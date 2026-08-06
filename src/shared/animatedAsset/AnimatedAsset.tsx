import type { CSSProperties } from 'react'
import styled from 'styled-components'
import { useAnimatedAsset } from './useAnimatedAsset'

export type AnimatedAssetProps = {
  asset: string
  color?: string
  size?: CSSProperties['width']
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  intervalMs?: number
  isPlaying?: boolean
  className?: string
  ariaLabel?: string
}

type AnimatedAssetRootProps = {
  $color?: string
  $width?: string
  $height?: string
  $hasExplicitSize: boolean
}

function resolveCssSize(value?: CSSProperties['width']) {
  if (typeof value === 'number') {
    return `${value}px`
  }

  return value
}

const AnimatedAssetRoot = styled.span<AnimatedAssetRootProps>`
  display: inline-flex;
  flex-shrink: 0;
  line-height: 0;
  color: ${({ $color }) => $color ?? 'currentColor'};

  ${({ $width }) => ($width ? `inline-size: ${String($width)};` : '')}
  ${({ $height }) => ($height ? `block-size: ${String($height)};` : '')}

  & > svg {
    display: block;
    ${({ $hasExplicitSize }) =>
      $hasExplicitSize
        ? `
      inline-size: 100%;
      block-size: 100%;
    `
        : ''}
  }
`

export function AnimatedAsset({
  asset,
  color,
  size,
  width,
  height,
  intervalMs = 150,
  isPlaying = true,
  className,
  ariaLabel,
}: AnimatedAssetProps) {
  const resolvedWidth = resolveCssSize(width ?? size)
  const resolvedHeight = resolveCssSize(height ?? size)
  const { markup } = useAnimatedAsset({
    asset,
    intervalMs,
    isPlaying,
  })

  const isDecorative = !ariaLabel

  return (
    <AnimatedAssetRoot
      $color={color}
      $width={resolvedWidth}
      $height={resolvedHeight}
      $hasExplicitSize={Boolean(resolvedWidth || resolvedHeight)}
      aria-hidden={isDecorative}
      aria-label={ariaLabel}
      className={className}
      role={ariaLabel ? 'img' : undefined}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

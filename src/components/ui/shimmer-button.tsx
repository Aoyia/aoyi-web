import React, { type ComponentPropsWithoutRef, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

export interface ShimmerButtonProps extends ComponentPropsWithoutRef<'button'> {
  shimmerColor?: string
  shimmerSize?: string
  borderRadius?: string
  shimmerDuration?: string
  background?: string
  className?: string
  children?: React.ReactNode
}

export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      shimmerColor = '#ffffff',
      shimmerSize = '0.05em',
      shimmerDuration = '3s',
      borderRadius = '100px',
      background = 'rgba(79, 70, 229, 1)',
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        style={
          {
            '--spread': '90deg',
            '--shimmer-color': shimmerColor,
            '--radius': borderRadius,
            '--speed': shimmerDuration,
            '--cut': shimmerSize,
            '--bg': background,
          } as CSSProperties
        }
        className={cn(
          'group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden border border-white/10 px-5 py-2.5 text-sm font-medium text-white transition active:translate-y-px',
          'rounded-lg [border-radius:var(--radius)] [background:var(--bg)]',
          'hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      >
        <div className="-z-30 absolute inset-0 overflow-visible blur-[2px]">
          <div className="absolute inset-0 h-full w-full animate-shimmer-slide rounded-none">
            <div
              className="absolute -inset-full animate-spin-around rotate-0"
              style={{
                background: `conic-gradient(from calc(270deg - (var(--spread) * 0.5)), transparent 0, var(--shimmer-color) var(--spread), transparent var(--spread))`,
              }}
            />
          </div>
        </div>
        {children}
        <div
          className={cn(
            'absolute inset-0 size-full rounded-lg shadow-[inset_0_-8px_10px_#ffffff1f] transition-all duration-300',
            'group-hover:shadow-[inset_0_-6px_10px_#ffffff3f]',
            'group-active:shadow-[inset_0_-10px_10px_#ffffff3f]'
          )}
        />
        <div className="absolute -z-20 inset-[var(--cut)] rounded-[var(--radius)] [background:var(--bg)]" />
      </button>
    )
  }
)
ShimmerButton.displayName = 'ShimmerButton'

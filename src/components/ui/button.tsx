/**
 * @fileoverview Button Component
 * 
 * Reusable button component built on top of HTML button element with
 * multiple variants, sizes, and accessibility features. Optimized for
 * both desktop and mobile interactions.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * @interface ButtonProps
 * @description Props for the Button component
 * 
 * @property {string} [variant] - Visual style variant of the button
 * @property {string} [size] - Size variant of the button
 * @property {boolean} [asChild] - Whether to render as child component
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant: default, outline, ghost, or destructive */
  variant?: 'default' | 'outline' | 'ghost' | 'destructive'
  /** Size variant: sm, md, or lg with touch-friendly mobile sizing */
  size?: 'sm' | 'md' | 'lg'
  /** Render as child component (for composition patterns) */
  asChild?: boolean
}

/**
 * @component Button
 * @description Versatile button component with multiple variants and sizes
 * 
 * Features:
 * - Multiple visual variants (default, outline, ghost, destructive)
 * - Responsive sizing with touch-friendly mobile targets
 * - Full accessibility support with focus management
 * - Consistent styling with design system
 * 
 * @param {ButtonProps} props - Component props
 * @param {React.Ref<HTMLButtonElement>} ref - Forwarded ref to button element
 * @returns {JSX.Element} Rendered button component
 * 
 * @example
 * <Button variant="default" size="md" onClick={handleClick}>
 *   Click me
 * </Button>
 * 
 * @example
 * <Button variant="destructive" size="sm" disabled>
 *   Delete
 * </Button>
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', asChild = false, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background'

    const variants = {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
      destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
    }

    const sizes = {
      sm: 'h-9 px-3 rounded-md min-h-[44px] sm:min-h-0 sm:h-9', // Touch-friendly on mobile
      md: 'h-10 py-2 px-4 min-h-[44px] sm:min-h-0 sm:h-10',
      lg: 'h-11 px-8 rounded-md min-h-[44px] sm:min-h-0 sm:h-11'
    }

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        {...props}
      />
    )
  }
)

Button.displayName = 'Button'

export { Button }
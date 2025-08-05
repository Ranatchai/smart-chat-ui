/**
 * @fileoverview Input Component
 * 
 * Reusable input component with consistent styling and mobile optimizations.
 * Prevents zoom on iOS devices and provides touch-friendly interactions.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * @interface InputProps
 * @description Props for the Input component
 * Extends standard HTML input attributes
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { }

/**
 * @component Input
 * @description Styled input component with mobile optimizations
 * 
 * Features:
 * - Consistent styling with design system
 * - Mobile-optimized to prevent zoom on iOS
 * - Touch-friendly interactions
 * - Full accessibility support
 * - File input styling support
 * 
 * @param {InputProps} props - Component props
 * @param {React.Ref<HTMLInputElement>} ref - Forwarded ref to input element
 * @returns {JSX.Element} Rendered input component
 * 
 * @example
 * <Input type="text" placeholder="Enter your message" />
 * 
 * @example
 * <Input type="email" required aria-label="Email address" />
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          // Mobile-specific styling to prevent zoom on iOS
          'text-base sm:text-sm',
          'touch-manipulation',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'

export { Input }
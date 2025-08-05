/**
 * @fileoverview Textarea Component
 * 
 * Reusable textarea component with consistent styling and mobile optimizations.
 * Provides multi-line text input with auto-resize capabilities and touch-friendly
 * interactions.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * @interface TextareaProps
 * @description Props for the Textarea component
 * Extends standard HTML textarea attributes
 */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { }

/**
 * @component Textarea
 * @description Multi-line text input component with mobile optimizations
 * 
 * Features:
 * - Consistent styling with design system
 * - Mobile-optimized to prevent zoom on iOS
 * - Touch-friendly interactions
 * - Minimum height with flexible expansion
 * - Full accessibility support
 * 
 * @param {TextareaProps} props - Component props
 * @param {React.Ref<HTMLTextAreaElement>} ref - Forwarded ref to textarea element
 * @returns {JSX.Element} Rendered textarea component
 * 
 * @example
 * <Textarea placeholder="Enter your message..." rows={4} />
 * 
 * @example
 * <Textarea value={message} onChange={handleChange} required />
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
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
Textarea.displayName = 'Textarea'

export { Textarea }
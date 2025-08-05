/**
 * @fileoverview Dialog Components
 * 
 * Accessible dialog components built on top of Radix UI Dialog primitives.
 * Provides modal dialogs with proper focus management, keyboard navigation,
 * and screen reader support.
 * 
 * @author Aerogram Team
 * @version 1.0.0
 * @since 2024
 */

import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * @component Dialog
 * @description Root dialog component that manages open/close state
 */
const Dialog = DialogPrimitive.Root

/**
 * @component DialogTrigger
 * @description Button that triggers the dialog to open
 */
const DialogTrigger = DialogPrimitive.Trigger

/**
 * @component DialogPortal
 * @description Portal component that renders dialog content in document body
 */
const DialogPortal = DialogPrimitive.Portal

/**
 * @component DialogClose
 * @description Button that closes the dialog
 */
const DialogClose = DialogPrimitive.Close

/**
 * @component DialogOverlay
 * @description Semi-transparent overlay that appears behind the dialog
 * 
 * Features:
 * - Backdrop blur effect
 * - Smooth fade animations
 * - Click-to-close functionality
 * 
 * @param {React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>} props - Component props
 * @param {React.Ref} ref - Forwarded ref to overlay element
 * @returns {JSX.Element} Rendered overlay component
 */
const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

/**
 * @component DialogContent
 * @description Main dialog content container with close button
 * 
 * Features:
 * - Centered positioning with responsive sizing
 * - Smooth zoom and slide animations
 * - Built-in close button with accessibility
 * - Focus trap for keyboard navigation
 * 
 * @param {React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>} props - Component props
 * @param {React.Ref} ref - Forwarded ref to content element
 * @returns {JSX.Element} Rendered dialog content
 */
const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg md:w-full',
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
))
DialogContent.displayName = DialogPrimitive.Content.displayName

/**
 * @component DialogHeader
 * @description Header section for dialog title and description
 * 
 * @param {React.HTMLAttributes<HTMLDivElement>} props - Standard div props
 * @returns {JSX.Element} Rendered header section
 */
const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col space-y-1.5 text-center sm:text-left',
      className
    )}
    {...props}
  />
)
DialogHeader.displayName = 'DialogHeader'

/**
 * @component DialogFooter
 * @description Footer section for dialog actions and buttons
 * 
 * @param {React.HTMLAttributes<HTMLDivElement>} props - Standard div props
 * @returns {JSX.Element} Rendered footer section
 */
const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
      className
    )}
    {...props}
  />
)
DialogFooter.displayName = 'DialogFooter'

/**
 * @component DialogTitle
 * @description Accessible title for the dialog
 * 
 * @param {React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>} props - Component props
 * @param {React.Ref} ref - Forwarded ref to title element
 * @returns {JSX.Element} Rendered dialog title
 */
const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-lg font-semibold leading-none tracking-tight',
      className
    )}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

/**
 * @component DialogDescription
 * @description Accessible description for the dialog
 * 
 * @param {React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>} props - Component props
 * @param {React.Ref} ref - Forwarded ref to description element
 * @returns {JSX.Element} Rendered dialog description
 */
const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
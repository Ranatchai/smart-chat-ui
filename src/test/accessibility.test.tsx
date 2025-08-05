import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'

// Extend expect with jest-axe matchers
expect.extend(toHaveNoViolations)

describe('Accessibility Tests', () => {
  describe('Button component accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(<Button>Click me</Button>)
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should have proper ARIA attributes when disabled', async () => {
      const { container } = render(<Button disabled>Disabled button</Button>)

      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-disabled', 'true')

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should support ARIA labels', async () => {
      const { container } = render(
        <Button aria-label="Close dialog">×</Button>
      )

      const button = screen.getByRole('button', { name: 'Close dialog' })
      expect(button).toBeInTheDocument()

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })

  describe('Input component accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(
        <div>
          <Label htmlFor="test-input">Test Input</Label>
          <Input id="test-input" />
        </div>
      )

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should be properly labeled', () => {
      render(
        <div>
          <Label htmlFor="email-input">Email Address</Label>
          <Input id="email-input" type="email" />
        </div>
      )

      const input = screen.getByLabelText('Email Address')
      expect(input).toBeInTheDocument()
      expect(input).toHaveAttribute('type', 'email')
    })

    it('should support ARIA descriptions', async () => {
      const { container } = render(
        <div>
          <Label htmlFor="password-input">Password</Label>
          <Input
            id="password-input"
            type="password"
            aria-describedby="password-help"
          />
          <div id="password-help">
            Password must be at least 8 characters long
          </div>
        </div>
      )

      const input = screen.getByLabelText('Password')
      expect(input).toHaveAttribute('aria-describedby', 'password-help')

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should indicate required fields', async () => {
      const { container } = render(
        <div>
          <Label htmlFor="required-input">
            Required Field <span aria-label="required">*</span>
          </Label>
          <Input id="required-input" required />
        </div>
      )

      const input = screen.getByLabelText(/Required Field/)
      expect(input).toBeRequired()

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })

  describe('Form accessibility', () => {
    it('should have proper form structure', async () => {
      const { container } = render(
        <form>
          <fieldset>
            <legend>User Information</legend>

            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" required />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required />
            </div>

            <Button type="submit">Submit</Button>
          </fieldset>
        </form>
      )

      expect(screen.getByRole('form')).toBeInTheDocument()
      expect(screen.getByRole('group', { name: 'User Information' })).toBeInTheDocument()

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })

  describe('Keyboard navigation', () => {
    it('should support keyboard navigation for buttons', () => {
      render(
        <div>
          <Button>First Button</Button>
          <Button>Second Button</Button>
          <Button disabled>Disabled Button</Button>
        </div>
      )

      const buttons = screen.getAllByRole('button')

      // Check that buttons are focusable (except disabled)
      expect(buttons[0]).not.toHaveAttribute('tabindex', '-1')
      expect(buttons[1]).not.toHaveAttribute('tabindex', '-1')
      expect(buttons[2]).toBeDisabled()
    })

    it('should support keyboard navigation for inputs', () => {
      render(
        <div>
          <Input placeholder="First input" />
          <Input placeholder="Second input" />
          <Input placeholder="Disabled input" disabled />
        </div>
      )

      const inputs = screen.getAllByRole('textbox')

      // Check that inputs are focusable (except disabled)
      expect(inputs[0]).not.toHaveAttribute('tabindex', '-1')
      expect(inputs[1]).not.toHaveAttribute('tabindex', '-1')
      expect(inputs[2]).toBeDisabled()
    })
  })

  describe('Color contrast and visual accessibility', () => {
    it('should have sufficient color contrast for buttons', async () => {
      const { container } = render(
        <div>
          <Button variant="default">Default Button</Button>
          <Button variant="outline">Outline Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="destructive">Destructive Button</Button>
        </div>
      )

      // axe will check color contrast automatically
      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('should not rely solely on color for information', () => {
      render(
        <div>
          <Button variant="destructive">
            <span aria-label="Delete">🗑️</span> Delete Item
          </Button>
        </div>
      )

      // The button has both an icon and text, not relying solely on color
      const button = screen.getByRole('button', { name: /Delete Item/ })
      expect(button).toBeInTheDocument()
    })
  })

  describe('Screen reader compatibility', () => {
    it('should provide meaningful text for screen readers', () => {
      render(
        <div>
          <Button aria-label="Add new item">+</Button>
          <Button>
            <span aria-hidden="true">👤</span>
            <span className="sr-only">User profile</span>
          </Button>
        </div>
      )

      expect(screen.getByRole('button', { name: 'Add new item' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'User profile' })).toBeInTheDocument()
    })

    it('should hide decorative elements from screen readers', () => {
      render(
        <Button>
          <span aria-hidden="true">🎉</span>
          Celebrate
        </Button>
      )

      const button = screen.getByRole('button', { name: 'Celebrate' })
      expect(button).toBeInTheDocument()

      const decorativeIcon = button.querySelector('[aria-hidden="true"]')
      expect(decorativeIcon).toBeInTheDocument()
    })
  })
})
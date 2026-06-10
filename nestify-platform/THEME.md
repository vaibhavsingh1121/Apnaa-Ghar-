# Nestify Platform Theme Configuration

## Overview

The Nestify Platform uses a comprehensive design system built on Tailwind CSS v4 and ShadCN UI components. This document outlines the complete theme configuration, design tokens, and usage guidelines.

## Design Philosophy

- **Mobile-First**: Responsive design starting from 320px viewports
- **Trust-Centric**: Visual indicators for verified properties and vendors
- **Accessibility**: WCAG 2.1 AA compliant with proper contrast ratios and touch targets
- **Performance**: Optimized for fast page loads and smooth interactions

## Color System

### Primary Colors (Trust Blue)

The primary color palette conveys trust, reliability, and professionalism.

```css
--primary-500: #2196F3  /* Main brand color */
```

**Usage:**
- Primary CTAs and buttons
- Links and navigation active states
- Important information highlights
- Progress indicators

**Shades Available:** 50, 100, 200, 300, 400, 500, 600, 700, 800, 900

### Secondary Colors (Accent Orange)

The secondary palette provides warmth and draws attention to key actions.

```css
--secondary-500: #FF9800  /* Accent color */
```

**Usage:**
- Secondary CTAs
- Badges and tags
- Hover states
- Call-to-action elements

**Shades Available:** 50, 100, 200, 300, 400, 500, 600, 700, 800, 900

### Neutral Colors

Gray scale for backgrounds, borders, and text.

```css
--gray-50: #FAFAFA   /* Lightest backgrounds */
--gray-500: #9E9E9E  /* Secondary text */
--gray-900: #212121  /* Primary text */
```

**Usage:**
- Background colors (50-200)
- Border and dividers (200-300)
- Disabled states (300-400)
- Text (500-900)

### Semantic Colors

#### Success (Green)
```css
--success-500: #4CAF50
```
- Success messages
- Positive confirmations
- Completed states

#### Warning (Orange)
```css
--warning-500: #FF9800
```
- Warning messages
- Attention needed
- Pending actions

#### Error (Red)
```css
--error-500: #F44336
```
- Error messages
- Validation failures
- Destructive actions

#### Info (Blue)
```css
--info-500: #2196F3
```
- Informational messages
- Helpful tips
- Neutral notifications

### Verification Badge
```css
--verified: #10B981
--verified-bg: #D1FAE5
```

**Usage:**
- Trust badges for verified properties
- Verified vendor indicators
- Authentication status

## Typography

### Font Families

```css
--font-sans: 'Inter', system fonts
--font-heading: 'Poppins', 'Inter', sans-serif
--font-mono: 'Fira Code', 'Courier New', monospace
```

### Font Sizes

| Token | Size | Usage |
|-------|------|-------|
| `text-xs` | 12px | Small labels, captions |
| `text-sm` | 14px | Body text small, metadata |
| `text-base` | 16px | Base body text |
| `text-lg` | 18px | Emphasized text |
| `text-xl` | 20px | Small headings |
| `text-2xl` | 24px | H3 headings |
| `text-3xl` | 30px | H2 headings |
| `text-4xl` | 36px | H1 headings |
| `text-5xl` | 48px | Hero headings |
| `text-6xl` | 60px | Large hero text |

### Font Weights

- `font-light`: 300
- `font-normal`: 400
- `font-medium`: 500
- `font-semibold`: 600
- `font-bold`: 700
- `font-extrabold`: 800

### Line Heights

- `leading-tight`: 1.25 (Headings)
- `leading-normal`: 1.5 (Body text)
- `leading-relaxed`: 1.625
- `leading-loose`: 2 (Spacious paragraphs)

## Spacing System

Based on 8px baseline grid:

```
0, 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px, 80px, 96px, 128px
```

**Tailwind Classes:**
- `p-4` = 16px padding
- `m-8` = 32px margin
- `gap-6` = 24px gap

## Border Radius

| Token | Size | Usage |
|-------|------|-------|
| `radius-sm` | 4px | Small elements |
| `radius-md` | 8px | Buttons, inputs |
| `radius-lg` | 12px | Cards |
| `radius-xl` | 16px | Modals, large cards |
| `radius-2xl` | 24px | Special containers |
| `radius-full` | 9999px | Circular (avatars, pills) |

## Shadows

```css
--shadow-sm:  Subtle shadow for cards
--shadow-md:  Medium elevation
--shadow-lg:  High elevation (modals)
--shadow-xl:  Extra high elevation
--shadow-2xl: Maximum elevation (overlays)
```

## Responsive Breakpoints

| Breakpoint | Width | Device Type |
|------------|-------|-------------|
| `sm` | 640px | Small tablets |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large desktops |

### Mobile-First Approach

- **Mobile (< 640px)**: Single column, full-width CTAs, stacked components
- **Tablet (640px - 1023px)**: 2-column grids, collapsible sidebars
- **Desktop (1024px+)**: Multi-column layouts, fixed sidebars, optimal readability

## Animation & Transitions

### Timing

- `transition-fast`: 150ms (Hover states, instant feedback)
- `transition-base`: 250ms (Default transitions)
- `transition-slow`: 350ms (Page transitions, modals)

### Easing Functions

- `ease-in`: Accelerates into motion
- `ease-out`: Decelerates out of motion
- `ease-in-out`: Smooth acceleration and deceleration

### Guidelines

- Use `transform` and `opacity` for best performance
- Hover states: 150ms for instant feedback
- Modals/Overlays: 250ms for smooth appearance
- Page transitions: 350ms for elegant movement

## Accessibility

### Touch Targets

- **Minimum**: 44px × 44px (WCAG requirement)
- **Comfortable**: 48px × 48px (recommended)

### Color Contrast

- **Normal text**: 4.5:1 minimum contrast ratio
- **Large text**: 3:1 minimum contrast ratio
- **UI components**: 3:1 minimum contrast ratio

### Focus Indicators

All interactive elements have visible focus states with 3:1 minimum contrast.

## ShadCN UI Components

### Installed Components

Essential components already configured:

- **Form Controls**: Button, Input, Textarea, Select, Checkbox, Radio Group, Switch, Label
- **Containers**: Card, Dialog, Sheet, Alert, Alert Dialog
- **Data Display**: Table, Badge, Avatar, Separator, Skeleton
- **Overlays**: Popover, Tooltip, Dropdown Menu
- **Navigation**: Tabs, Accordion
- **Feedback**: Progress, Alert, Sonner (Toast)
- **Date**: Calendar
- **Input**: Slider

### Component Usage

All components are located in `src/components/ui/` and can be imported:

```tsx
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
```

### Tooltip Provider

To use tooltips, wrap your app with `TooltipProvider`:

```tsx
import { TooltipProvider } from '@/components/ui/tooltip';

export default function RootLayout({ children }) {
  return (
    <TooltipProvider>
      {children}
    </TooltipProvider>
  );
}
```

## Theme Customization

### Using CSS Variables

All theme tokens are available as CSS custom properties:

```css
.my-component {
  color: var(--color-primary-500);
  padding: var(--spacing-4);
  border-radius: var(--radius-md);
  transition: var(--transition-base);
}
```

### Using Tailwind Classes

```tsx
<div className="bg-primary-500 text-white p-4 rounded-md transition-base">
  Primary Button Style
</div>
```

### TypeScript Theme Object

Import the theme object for type-safe access:

```ts
import { theme } from '@/lib/theme';

const primaryColor = theme.colors.primary[500];
const baseFontSize = theme.typography.fontSize.base;
```

## Dark Mode Support

The theme includes full dark mode support via the `.dark` class:

```tsx
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  Content that adapts to theme
</div>
```

## Best Practices

1. **Use semantic color names**: Prefer `bg-primary-500` over specific hex codes
2. **Follow spacing scale**: Use spacing tokens instead of arbitrary values
3. **Maintain consistency**: Stick to defined font sizes and weights
4. **Test responsiveness**: Verify on mobile, tablet, and desktop viewports
5. **Ensure accessibility**: Check contrast ratios and keyboard navigation
6. **Use design tokens**: Reference CSS variables for consistency

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [ShadCN UI Documentation](https://ui.shadcn.com/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- Design System: `src/lib/theme.ts`
- Global Styles: `src/app/globals.css`

---
name: Celestial Minimalism
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#3f484e'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#6f787e'
  outline-variant: '#bec8ce'
  surface-tint: '#006686'
  primary: '#006686'
  on-primary: '#ffffff'
  primary-container: '#7dd3fc'
  on-primary-container: '#005b78'
  inverse-primary: '#7bd1fa'
  secondary: '#3b665f'
  on-secondary: '#ffffff'
  secondary-container: '#bdece2'
  on-secondary-container: '#416c65'
  tertiary: '#67587b'
  on-tertiary: '#ffffff'
  tertiary-container: '#d4c1ea'
  on-tertiary-container: '#5c4d70'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c0e8ff'
  primary-fixed-dim: '#7bd1fa'
  on-primary-fixed: '#001e2b'
  on-primary-fixed-variant: '#004d66'
  secondary-fixed: '#bdece2'
  secondary-fixed-dim: '#a2d0c6'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#224e47'
  tertiary-fixed: '#eddcff'
  tertiary-fixed-dim: '#d2bfe8'
  on-tertiary-fixed: '#221534'
  on-tertiary-fixed-variant: '#4f4062'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  margin-mobile: 20px
  margin-desktop: 40px
  gutter: 16px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

The design system is anchored in the concept of "Celestial Productivity"—a philosophy that views habit formation not as a chore, but as a path to mental clarity and personal expansion. The brand personality is peaceful yet disciplined, evoking the feeling of a clear morning sky. 

The visual style blends **Modern Minimalism** with **Glassmorphism**. It prioritizes breathability through heavy whitespace (using "Ice Blue" as a negative space color) and high-quality typography. The interface should feel ethereal and light, using translucent layers and soft gradients to suggest depth without weight. Every interaction should feel like a "breath of fresh air," utilizing smooth, decelerated transitions to reinforce a sense of calm.

## Colors

The palette is derived from atmospheric gradients. 
- **Primary (Sky Blue):** Used for primary actions and active habit states. It represents focus and clarity.
- **Secondary (Light Cyan):** Used for secondary progress indicators and subtle highlights.
- **Tertiary (Soft Lavender):** Reserved for "delight" moments, such as completing a streak or reaching a milestone.
- **Accent (Mint):** Specifically used for positive reinforcement and "Success" states.
- **Neutral/Background:** The "Soft White" and "Ice Blue" act as the canvas, ensuring the UI feels expansive and never cluttered.

Gradients should be used sparingly, primarily as background "auras" or subtle fills within large cards, moving from Sky Blue to Light Cyan at a 135-degree angle.

## Typography

This design system utilizes **Plus Jakarta Sans** for its entire type scale. The font's soft, rounded apertures provide a welcoming and optimistic feel that aligns with the habit-tracking mission.

- **Headlines:** Use tighter letter-spacing and heavier weights to create a strong focal point for daily goals.
- **Body Text:** Use "Body-md" for general interface text to maintain high legibility against translucent backgrounds.
- **Labels:** Use the uppercase "Label-caps" for category headers and metadata to provide clear structural hierarchy without needing heavy borders.

## Layout & Spacing

This design system follows a **fluid, mobile-first grid** system. Given the nature of a habit tracker, the layout is optimized for thumb-reach and one-handed use.

- **Grid Model:** Use a 4-column grid for mobile and a 12-column fixed-width grid for desktop (max-width 1200px).
- **Safe Zones:** Generous 20px margins on mobile ensure that the "Glass" cards have room to "float" over the background.
- **Spacing Rhythm:** Use 8px increments. "Stack-md" (24px) is the standard vertical rhythm between distinct habit cards.
- **Reflow:** On tablet and desktop, cards should shift from a vertical stack to a multi-column masonry layout to prevent excessive line lengths.

## Elevation & Depth

Visual hierarchy in this design system is achieved through **Glassmorphism** and **Ambient Shadows** rather than stark color changes.

- **The Surface:** Main containers use a semi-transparent white (Alpha 60-80%) with a `backdrop-filter: blur(12px)`.
- **The Border:** Glass elements must have a 1px solid border at a very low opacity (White, Alpha 30%) to simulate the edge of a glass pane.
- **Shadows:** Shadows are extra-diffused. Use a "Sky Blue" tint in the shadow color (e.g., `#7DD3FC` at 15% opacity) to make the elements feel like they are floating in an atmosphere rather than sitting on a gray floor.
- **Hierarchy:** 
    - *Level 1 (Base):* The background gradient.
    - *Level 2 (Cards):* Glassmorphic containers for habit items.
    - *Level 3 (Modals/Overlays):* Higher blur (20px) and a slightly more opaque white to bring focus to the foreground.

## Shapes

The shape language is consistently **Rounded**. The level 2 setting (0.5rem base) provides a friendly, modern aesthetic that feels premium and polished. 

- **Cards:** Use `rounded-lg` (1rem) for all habit cards and main containers to soften the UI.
- **Buttons:** Use `rounded-xl` (1.5rem) or full-pill shapes to make them feel "touchable" and inviting.
- **Checkboxes:** Unlike traditional square boxes, checkboxes in this system should be circular to echo the "cycle" of habits and the "celestial" theme.

## Components

- **Buttons:** Primary buttons use a Sky Blue gradient with a soft shadow. Secondary buttons are "Ghost" style with a thin light-cyan border.
- **Habit Cards:** The core component. A glassmorphic container with a progress ring (circular) on the right and typography on the left.
- **Chips:** Small, pill-shaped tags used for habit categories (e.g., "Health," "Mindfulness"). Use the Tertiary (Lavender) or Accent (Mint) colors with 10% opacity for the background and 100% for the text.
- **Progress Rings:** Use a soft, thick stroke. The "incomplete" track should be a very pale Ice Blue, while the "complete" track uses the Sky Blue gradient.
- **Input Fields:** Minimalist. No bottom border; instead, use a very light-blue tinted background with high roundedness (0.5rem) and a subtle inner shadow.
- **Floating Action Button (FAB):** A large, pill-shaped button at the bottom center of the screen for "Add Habit," utilizing the primary Sky Blue color and a more pronounced shadow to signify its importance.
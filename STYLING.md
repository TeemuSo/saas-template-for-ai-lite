# Styling guide

Styles use Tailwind CSS 4. The design tokens are CSS variables in `app/globals.css`.

## Rebrand

Change two variables under `:root`:

```css
--primary: 24 85% 53.1%;  /* buttons, links, highlights */
--neutral: 0 0% 35%;      /* secondary text and borders */
```

Values are hue, saturation and lightness, without `hsl()`. Some starting points:

| Look | `--primary` | `--neutral` |
| --- | --- | --- |
| Blue | `220 91% 60%` | `220 9% 40%` |
| Green | `142 76% 30%` | `140 6% 40%` |
| Purple | `262 84% 58%` | `260 6% 40%` |

Check that white button text stays readable on your color.

The same block holds `--radius` for rounded corners and `--duration-fast`, `--duration-medium` and `--duration-slow` for animation speed. The font is set in `app/layout.tsx` with `next/font`.

## Use the tokens

```tsx
<div className="bg-background text-foreground border border-border">
  <p className="text-muted-foreground">Secondary text</p>
  <a className="text-primary">Link</a>
</div>
```

Prefer these to fixed colors such as `text-gray-600`, so a rebrand reaches everything. Also available: `bg-muted`, `text-destructive`, `text-success`.

## Components

`components/ui/` holds shadcn-style components. Add more with `pnpm dlx shadcn@latest add dialog`.

- `Button` variants: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`, `gradient`, `glassmorphism`
- `Card` variants: `default`, `elevated`, `glassmorphism`, `gradient`, `interactive`, `glow`

## Utility classes

Defined in `app/globals.css`:

- **Brand**: `gradient-bg`, `gradient-bg-subtle`, `gradient-text`
- **Badges**: `badge` with `badge-primary` or `badge-success`
- **Animation**: `animate-fade-in`, `animate-slide-up`, `animate-scale-in`, `animate-float`, `animate-gradient`
- **Hover**: `hover-scale`, `hover-lift`

Animations are switched off for people who ask their system for reduced motion.

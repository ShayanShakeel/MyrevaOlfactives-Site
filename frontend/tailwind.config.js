/** @type {import('tailwindcss').Config} */
//
//  Myreva Olfactives — design tokens
//  Brand colour: olive #69672D (olive-600)
//
//  Everything visual flows from this file + src/index.css.
//  To retune the look, change values here — not the components.
//
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // Badges are built dynamically (`category-badge-${category}`), so Tailwind can't
  // see them in the source — safelist them or they get purged from the build.
  safelist: ['category-badge-homme', 'category-badge-femme', 'category-badge-unisex'],
  theme: {
    extend: {
      colors: {
        // ── Brand: olive ─────────────────────────────
        olive: {
          50:  '#F8F8F2',
          100: '#F0EFE0',
          200: '#E3E1C0',
          300: '#D1CF94',
          400: '#B8B561',
          500: '#908E41',
          600: '#69672D',   // ← brand colour (buttons, accents, links)
          700: '#525123',   // hover / pressed
          800: '#3D3C1A',
          900: '#2A2913',
          950: '#18180B',
        },

        // ── Surfaces (warm, faintly olive-tinted neutrals) ──
        canvas:  '#FAFAF6',   // page background
        surface: '#FFFFFF',   // cards, inputs, drawers
        sand:    '#F3F2EA',   // alternate sections, subtle fills

        // ── Lines ────────────────────────────────────
        line: {
          DEFAULT: '#E7E5D9', // hairlines & dividers
          strong:  '#D2CFBD', // input / button outlines
        },

        // ── Text ─────────────────────────────────────
        ink: {
          DEFAULT: '#1F2015', // headings, primary text
          soft:    '#4B4C3D', // body copy
          muted:   '#686959', // captions, labels (AA on canvas)
          faint:   '#9A9B88', // decorative only — not for real text
        },

        // ── Feedback ─────────────────────────────────
        danger: {
          DEFAULT: '#A5402B',
          soft:    '#FBF0ED',
          line:    '#E9C4BA',
        },
      },

      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        body:    ['"Jost"', 'system-ui', 'sans-serif'],
        accent:  ['"Jost"', 'system-ui', 'sans-serif'],   // small uppercase labels
      },

      boxShadow: {
        soft:  '0 1px 2px rgba(31,32,21,0.04), 0 8px 24px rgba(31,32,21,0.06)',
        lift:  '0 2px 4px rgba(31,32,21,0.05), 0 16px 40px rgba(31,32,21,0.10)',
      },

      animation: {
        'fade-in':        'fadeIn 0.5s ease forwards',
        'slide-up':       'slideUp 0.5s ease forwards',
        'slide-in-right': 'slideInRight 0.35s ease forwards',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}

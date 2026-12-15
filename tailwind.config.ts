import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        char: 'rgb(var(--c-char) / <alpha-value>)',
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        parchment: 'rgb(var(--c-parchment) / <alpha-value>)',
        rail: 'rgb(var(--c-rail) / <alpha-value>)',
        railink: 'rgb(var(--c-railink) / <alpha-value>)',
        brass: 'rgb(var(--c-brass) / <alpha-value>)',
        brasslight: 'rgb(var(--c-brasslight) / <alpha-value>)',
        ember: 'rgb(var(--c-ember) / <alpha-value>)',
        sage: 'rgb(var(--c-sage) / <alpha-value>)',
        clay: 'rgb(var(--c-clay) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.28em',
      },
      boxShadow: {
        plate: '0 1px 0 rgb(255 255 255 / 0.04) inset, 0 30px 60px -44px rgb(0 0 0 / 0.55)',
        glow: '0 0 60px -10px rgb(194 160 90 / 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;

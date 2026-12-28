/** @type {import('tailwindcss').Config} */
const space = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        'mono': ['"JetBrains Mono Variable"', 'ui-monospace', 'Consolas', 'monospace'],
        'sans': ['"Outfit Variable"', 'system-ui', 'sans-serif'],
        'display': ['"Syne Variable"', '"Outfit Variable"', 'sans-serif'],
      },
      // Every value comes from src/styles/tokens.css
      colors: {
        bg: 'var(--bg)',
        surface: { DEFAULT: 'var(--surface)', 2: 'var(--surface-2)', 3: 'var(--surface-3)' },
        line: { DEFAULT: 'var(--border)', strong: 'var(--border-strong)' },
        ink: 'var(--text)',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: 'var(--accent)',
          ink: 'var(--accent-ink)',
          text: 'var(--accent-text)',
          soft: 'var(--accent-soft)',
        },
        danger: { DEFAULT: 'var(--danger)', soft: 'var(--danger-soft)' },
        warn: { DEFAULT: 'var(--warn)', soft: 'var(--warn-soft)' },
        info: { DEFAULT: 'var(--info)', soft: 'var(--info-soft)' },
      },
      spacing: Object.fromEntries(space.map(n => [n, `var(--space-${n})`])),
      maxWidth: { container: 'var(--container)' },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        full: 'var(--radius-full)',
      },
      boxShadow: { sm: 'var(--shadow-sm)', md: 'var(--shadow-md)', lg: 'var(--shadow-lg)' },
      transitionDuration: {
        DEFAULT: 'var(--duration-base)',
        fast: 'var(--duration-fast)',
        slow: 'var(--duration-slow)',
      },
      transitionTimingFunction: { DEFAULT: 'var(--ease-out)' },
    },
  },
  plugins: [],
}

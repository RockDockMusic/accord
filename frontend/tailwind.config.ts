import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        chamber: 'var(--chamber)',
        chamberDeep: 'var(--chamber-deep)',
        panel: 'var(--panel)',
        raised: 'var(--raised)',
        brass: 'var(--brass)',
        accord: 'var(--accord)',
        impasse: 'var(--impasse)',
        ivory: 'var(--ivory)',
        muted: 'var(--muted)',
        line: 'var(--line)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;

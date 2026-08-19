/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        border: 'hsl(var(--border))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
      },
      borderRadius: {
        lg: '18px',
        md: '14px',
        sm: '10px',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Segoe UI"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,.04), 0 1px 2px rgba(0,0,0,.04)',
        lift: '0 18px 50px rgba(0,0,0,.10), 0 2px 8px rgba(0,0,0,.04)',
        glow: '0 0 0 1px rgba(0,113,227,.12), 0 18px 50px rgba(0,113,227,.12)',
      },
      maxWidth: {
        page: '1120px',
      },
      keyframes: {
        aurora: {
          '0%, 100%': { transform: 'translate3d(-4%, -2%, 0) scale(1)' },
          '50%': { transform: 'translate3d(6%, 4%, 0) scale(1.08)' },
        },
        'aurora-alt': {
          '0%, 100%': { transform: 'translate3d(6%, 2%, 0) scale(1.05)' },
          '50%': { transform: 'translate3d(-8%, -4%, 0) scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        aurora: 'aurora 18s ease-in-out infinite',
        'aurora-alt': 'aurora-alt 22s ease-in-out infinite',
        shimmer: 'shimmer 8s linear infinite',
      },
    },
  },
  plugins: [],
};

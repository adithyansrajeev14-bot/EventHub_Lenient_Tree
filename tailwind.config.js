/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#071120',
          card: 'rgba(255, 255, 255, 0.08)',
          subtle: 'rgba(255, 255, 255, 0.05)',
        },
        ink: {
          DEFAULT: '#F8FAFC',
          secondary: '#CBD5E1',
        },
        brand: {
          DEFAULT: '#60A5FA',
          hover: '#3B82F6',
          soft: 'rgba(96, 165, 250, 0.16)',
        },
        accent: {
          DEFAULT: '#FB7185',
          hover: '#F43F5E',
          soft: 'rgba(251, 113, 133, 0.16)',
          fill: '#2563EB',
          'fill-hover': '#1D4ED8',
        },
        line: {
          DEFAULT: 'rgba(255, 255, 255, 0.16)',
          strong: 'rgba(255, 255, 255, 0.28)',
        },
        muted: {
          DEFAULT: '#94A3B8',
        },
      },
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '6px',
        input: '6px',
        badge: '4px',
      },
      boxShadow: {
        card: '0 8px 28px rgba(2, 8, 23, 0.45)',
        dialog: '0 18px 46px rgba(2, 8, 23, 0.65)',
      },
    },
  },
  plugins: [],
};

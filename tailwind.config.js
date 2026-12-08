/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#FAF8F4',
          card: '#FFFFFF',
          subtle: '#F2EFE9',
        },
        ink: {
          DEFAULT: '#1C1B19',
          secondary: '#57534E',
        },
        brand: {
          DEFAULT: '#1F4D3A',
          hover: '#173A2B',
          soft: '#EDF3F0',
        },
        accent: {
          DEFAULT: '#C65D3B',
          hover: '#B04E2E',
          soft: '#FAF0EC',
        },
        line: {
          DEFAULT: '#E5E0D8',
          strong: '#D3CCC0',
        },
        muted: {
          DEFAULT: '#6E6960',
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
        card: '0 4px 14px rgba(28, 27, 25, 0.06)',
        dialog: '0 10px 30px rgba(28, 27, 25, 0.12)',
      },
    },
  },
  plugins: [],
};

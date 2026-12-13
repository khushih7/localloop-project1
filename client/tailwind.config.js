/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f7fb',
          100: '#e6ecf5',
          200: '#c9d6e8',
          300: '#9db3d1',
          400: '#6b8ab2',
          500: '#486a94',
          600: '#365279',
          700: '#2b4162',
          800: '#1f3049',
          900: '#0d1b32',
          950: '#081222',
        },
        leaf: {
          50: '#eefbf3',
          100: '#d5f5e2',
          200: '#aee9c8',
          300: '#78d7a5',
          400: '#41bd7d',
          500: '#1fa25f',
          600: '#12834c',
          700: '#0f6a40',
          800: '#105436',
          900: '#0e452e',
        },
        cream: '#f7faf7',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(13, 27, 50, 0.04), 0 12px 30px -18px rgba(13, 27, 50, 0.35)',
        lift: '0 2px 4px rgba(13, 27, 50, 0.05), 0 24px 48px -24px rgba(13, 27, 50, 0.35)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        pop: 'pop 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};

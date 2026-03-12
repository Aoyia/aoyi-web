/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#4f46e5',
          hover: '#4338ca',
          muted: '#e0e7ff',
        },
        surface: {
          DEFAULT: '#fafaf9',
          elevated: '#ffffff',
        },
        border: {
          DEFAULT: '#e7e5e4',
          focus: '#a78bfa',
        },
        muted: '#78716c',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04)',
      },
      keyframes: {
        'shimmer-slide': {
          to: { transform: 'translate(100%, 0)' },
        },
        'spin-around': {
          '0%': { transform: 'translateZ(0) rotate(0)' },
          '15%, 35%': { transform: 'translateZ(0) rotate(90deg)' },
          '65%, 85%': { transform: 'translateZ(0) rotate(270deg)' },
          '100%': { transform: 'translateZ(0) rotate(360deg)' },
        },
      },
      animation: {
        'shimmer-slide': 'shimmer-slide var(--speed, 3s) ease-in-out infinite alternate',
        'spin-around': 'spin-around calc(var(--speed, 3s) * 2) infinite linear',
      },
    },
  },
  plugins: [],
}

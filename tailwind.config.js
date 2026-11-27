/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cloud: {
          bg: '#060913',
          surface: '#0b1222',
          elevated: '#101a30',
          cyan: '#00d4ff',
          blue: '#0ea5e9',
          border: 'rgba(56, 189, 248, 0.18)',
        },
        aws: {
          navy: '#060913',
          orange: '#00d4ff',
          blue: '#0ea5e9',
          dark: '#0a101f',
          border: 'rgba(56, 189, 248, 0.16)',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      transitionTimingFunction: {
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}

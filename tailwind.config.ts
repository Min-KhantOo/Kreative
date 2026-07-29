import type { Config } from 'tailwindcss'
const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold:  { DEFAULT: '#B8924A', light: '#D4AA6A', dark: '#7A5C25' },
        ink:   { DEFAULT: '#111110', 2: '#1E1D1B', 3: '#2C2B28' },
        cream: { DEFAULT: '#FAFAF8', muted: '#F0EDE8' },
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans:  ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config

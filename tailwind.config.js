/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark Mode Palette
        'dark-bg': '#1e202c',
        'dark-primary': '#60519b',
        'dark-secondary': '#31323e',
        'dark-contrast': '#bfc0d1',
        
        // Light Mode Palette
        'light-bg': '#f1f2f2',
        'light-secondary-bg': '#c8d8e1',
        'light-primary-accent': '#00adc1',
        'light-secondary-accent': '#2d7282',

        // Keep existing colors if needed or merge them
        'bg-dark': '#020617',
        'bg-card': 'rgba(15, 23, 42, 0.5)',
        'accent-blue': '#38bdf8',
        'accent-purple': '#8b5cf6',
        'accent-glow': 'rgba(56, 189, 248, 0.4)',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
      animation: {
        'gradient-x': 'gradient-x 3s ease infinite',
        'soft-glow': 'soft-glow 2s ease-in-out infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
        },
        'soft-glow': {
          '0%, 100%': { opacity: 0.6, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
}

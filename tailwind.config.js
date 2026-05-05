/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0B1426',
        'bg-card': '#111C36',
        'bg-secondary': '#0F1A2E',
        'border-color': '#1F2A44',
        'status-green': '#22C55E',
        'status-amber': '#F59E0B',
        'status-red': '#EF4444',
        'status-purple': '#8B5CF6',
        'accent-blue': '#3B82F6',
        'accent-cyan': '#06B6D4',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

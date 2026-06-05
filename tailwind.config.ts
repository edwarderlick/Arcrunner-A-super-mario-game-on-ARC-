import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-dark': '#070714',
        'bg-card': '#0f0f2d',
        'arc-blue': '#3E74BB',
        'arc-neon': '#00d4ff',
        gold: '#FFD700',
        danger: '#FF2D78',
        success: '#00FF88',
        'text-main': '#E8E8FF'
      },
      fontFamily: {
        heading: ['"Press Start 2P"', 'cursive'],
        body: ['"VT323"', 'monospace']
      }
    },
  },
  plugins: [],
}

export default config

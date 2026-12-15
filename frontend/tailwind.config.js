/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#1C1F24',
        'bg-surface': '#262A31',
        'bg-elevated': '#171428',
        'primary': '#F2B705',
        'accent': '#F2B705',
        'hot': '#E5484D',
        'text': '#E8E4D9',
        'text-muted': '#969CA8',
      },
      fontFamily: {
        display: ['Archivo', 'sans-serif'],
        heading: ['Archivo', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-gaming': 'linear-gradient(90deg, #8B5CF6, #22D3EE)',
        'gradient-gaming-vertical': 'linear-gradient(180deg, #8B5CF6, #22D3EE)',
      },
      borderRadius: {
        'gaming': '12px',
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(139, 92, 246, 0.5)',
        'glow-accent': '0 0 20px rgba(34, 211, 238, 0.5)',
        'glow-hot': '0 0 20px rgba(244, 63, 94, 0.5)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'grid-move': 'grid-move 20s linear infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan': 'scan 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'grid-move': {
          '0%': { transform: 'translateY(0) translateZ(0)' },
          '100%': { transform: 'translateY(50px) translateZ(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5', boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)' },
          '50%': { opacity: '1', boxShadow: '0 0 30px rgba(139, 92, 246, 0.6)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
    },
  },
  plugins: [],
}

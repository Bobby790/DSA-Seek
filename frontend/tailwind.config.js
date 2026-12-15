/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg:       '#050d0a',
        panel:    '#081410',
        'panel-2':'#0b1a14',
        border:   '#1a3530',
        'border-lit': '#00e5a033',
        accent:   '#00e5a0',
        'accent-dim': '#00e5a015',
        'accent-mid': '#00e5a040',
        muted:    '#3a6a5a',
        'text-base': '#c8ede3',
        'text-dim':  '#5a8a78',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Courier New"', 'monospace'],
      },
      boxShadow: {
        'glow-sm': '0 0 8px #00e5a030',
        'glow':    '0 0 16px #00e5a040',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        bryl: {
          bg: '#0B0B0D',
          surface: '#111114',
          card: '#101013',
          cardHover: '#16161B',
          text: '#F2F2F2',
          muted: '#92929A',
          dim: '#65656D',
          border: '#29292F',
          borderHover: '#3D3D47',
          accent: 'var(--accent-color)',
        }
      },
      boxShadow: {
        'bryl-card': '0 25px 50px -12px rgba(0, 0, 0, 0.75)',
        'bryl-center': '0 35px 65px -15px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        'bryl-glow': '0 0 40px -10px rgba(255, 255, 255, 0.05)',
      },
      letterSpacing: {
        widest: '0.15em',
        editorial: '0.22em',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        slate: {
          950: '#0a0f1e',
        }
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { transform: 'translateY(20px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        pulse2: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
        scanline: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100vh)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '20%': { transform: 'translateX(-6px)' }, '40%': { transform: 'translateX(6px)' }, '60%': { transform: 'translateX(-6px)' }, '80%': { transform: 'translateX(6px)' } },
        countUp: { from: { transform: 'scale(1.4)', opacity: 0 }, to: { transform: 'scale(1)', opacity: 1 } },
        blink: { '0%,100%': { borderColor: 'transparent' }, '50%': { borderColor: '#22d3ee' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.4s ease',
        slideUp: 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        scanline: 'scanline 6s linear infinite',
        shake: 'shake 0.4s ease',
        countUp: 'countUp 0.3s ease',
        blink: 'blink 1s step-end infinite',
      }
    },
  },
  plugins: [],
};

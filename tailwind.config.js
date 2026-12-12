/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        turquoise: '#14B8A6',
        'turquoise-deep': '#0F766E',
        mint: '#A7F3D0',
        'aqua-bg': '#E0F7F4',
        peach: '#FFDCCB',
        gray: {
          soft: '#94A3B8',
        },
        ink: '#164E63',
        night: '#05292D',
        'night-soft': '#073B3F',
        gold: '#F2B66D',
        'ink-soft': '#5B7C8D',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

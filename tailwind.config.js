/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,vue,ts}",
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
  ],
  theme: {
    extend: {
      keyframes: {
        'matrix-fall': {
          '0%': { transform: 'translateY(-150px)', opacity: '0' },
          '5%': { opacity: '1' },
          '95%': { opacity: '1' },
          '100%': { transform: 'translateY(calc(100vh + 50px))', opacity: '0' }
        }
      },
      animation: {
        'matrix-fall': 'matrix-fall linear infinite'
      }
    },
  },
  plugins: [],
}

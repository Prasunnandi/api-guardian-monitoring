/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        telemetry: {
          50: '#ecfeff',
          900: '#164e63',
          950: '#083344',
        }
      }
    },
  },
  plugins: [],
}
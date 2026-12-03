/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'crest-navy': '#13294B',
        'ncc-red': '#C8102E',
        'ncc-sky': '#0072CE',
        'kakatiya-bronze': '#B46A28',
        'canvas-bg': '#F4F6F9',
        'column-track': '#E9EEF5',
        'card-border': '#D8E0EA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

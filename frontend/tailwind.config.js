/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#0D4F3C',
        'primary-light': '#1A6B5A',
        'background': '#FAF8F0',
        'accent': '#C41E3A',
        'accent-light': '#D64558',
        'text': '#333333',
        'text-light': '#666666',
        'border': '#E8E4D9',
      },
      fontFamily: {
        'serif': ['Noto Serif SC', 'SimSun', 'serif'],
        'sans': ['PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(13, 79, 60, 0.15)',
        'card': '0 4px 12px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
}

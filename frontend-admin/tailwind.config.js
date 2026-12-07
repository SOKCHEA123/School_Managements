const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    path.join(__dirname, 'public/index.html'),
    path.join(__dirname, 'index.html'),
    path.join(__dirname, 'src/**/*.{js,jsx,ts,tsx}'),
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
    './index.html',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          DEFAULT: '#2563eb',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
      fontFamily: {
        // ✅ ហ្វុនសម្រាប់ UI ទូទៅ
        sans: ['Inter', 'Kantumruy Pro', 'Khmer OS Battambang', 'Khmer M1', 'sans-serif'],
        khmer: ['Kantumruy Pro', 'Khmer OS Battambang', 'Battambang', 'Khmer M1', 'sans-serif'],
        battambang: ['Khmer OS Battambang', 'Battambang', 'Kantumruy Pro', 'sans-serif'],
        
        // 🔥 ហ្វុនខ្មែរបែបចលនា (Display & Handwriting)
        fasthand: ['Fasthand', 'Kantumruy Pro', 'cursive'],
        konkhmer: ['Konkhmer Sleokchher', 'Kantumruy Pro', 'cursive'],
        taprom: ['Taprom', 'Kantumruy Pro', 'cursive'],
        khmerM1: ['Khmer M1', 'Kantumruy Pro', 'Khmer OS Battambang', 'sans-serif'],
        
        // ✅ ហ្វុន Tacteing ថ្មី (បន្ថែមនៅទីនេះ)
        tacteing: ['Tacteing', 'Khmer OS Battambang', 'sans-serif'],

        // ═══════════════════════════════════════════════
        // ✨ ENGLISH FONTS ពេញនិយម (Popular & Beautiful)
        // ═══════════════════════════════════════════════

        // 🎯 Sans-serif ទំនើបៗ (Modern UI)
        poppins: ['Poppins', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        raleway: ['Raleway', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
        josefin: ['Josefin Sans', 'sans-serif'],

        // 📖 Sans-serif អានងាយ (Readable)
        roboto: ['Roboto', 'sans-serif'],
        opensans: ['Open Sans', 'sans-serif'],
        lato: ['Lato', 'sans-serif'],

        // 🖋️ Serif ស្អាតៗ (Elegant)
        playfair: ['Playfair Display', 'serif'],
        lora: ['Lora', 'serif'],
        merriweather: ['Merriweather', 'serif'],

        // ✍️ Handwriting និង Script (Decorative)
        dancing: ['Dancing Script', 'cursive'],
        greatvibes: ['Great Vibes', 'cursive'],
        pacifico: ['Pacifico', 'cursive'],

        // 💥 Display ខ្លាំងៗ (Bold Titles)
        bebas: ['Bebas Neue', 'sans-serif'],
        oswald: ['Oswald', 'sans-serif'],
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
        'text-ping-pong': 'pingPong 4s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 1s ease-out forwards',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pingPong: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(-15px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 5px rgba(96,165,250,0.5))' },
          '50%': { opacity: '0.8', filter: 'drop-shadow(0 0 15px rgba(96,165,250,0.9))' },
        },
      },
    },
  },
  plugins: [],
};
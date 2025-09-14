/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4fa',
          100: '#d9e2f5',
          200: '#b3c5eb',
          300: '#8da8e0',
          400: '#667bd6',
          500: '#4050cc',
          600: '#303ca9',
          700: '#263089',
          800: '#1c2469',
          900: '#121849',
          950: '#0b0e2a',
        },
        secondary: {
          50: '#ecf8f6',
          100: '#d0ece7',
          200: '#a1d9ce',
          300: '#71c5b6',
          400: '#42b19d',
          500: '#2a9783',
          600: '#1f7968',
          700: '#1b6154',
          800: '#184a42',
          900: '#163c36',
          950: '#0c2320',
        },
        accent: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
          950: '#450a0a',
        },
        gray: {
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#868e96',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
          950: '#0d0f10',
        },
        'naftal-yellow': '#F7B916',
        'naftal-blue': '#00205B',
        'naftal-black': '#000000',
        'naftal-white': '#FFFFFF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.7s ease',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-in-out',
        gradient: 'gradient 8s linear infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'scale(0.95)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      backgroundImage: {
        'login-gradient': 'linear-gradient(90deg,rgba(240, 181, 24, 1) 8%, rgba(0, 35, 102, 1) 55%)',
      },
    },
  },
  plugins: [],
};
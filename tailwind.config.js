/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        deep: {
          950: '#050a14',
          900: '#0A2463',
          800: '#0D2B73',
          700: '#153B8C',
          600: '#1E4DAD',
        },
        tech: {
          500: '#3E92CC',
          400: '#5AA9E0',
          300: '#7FC0EB',
        },
        accent: {
          orange: '#FF6B35',
          green: '#2EC4B6',
          yellow: '#FFE66D',
          red: '#E71D36',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(62, 146, 204, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(62, 146, 204, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'gradient-deep': 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        'gradient-card': 'linear-gradient(145deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
      },
    },
  },
  plugins: [],
};

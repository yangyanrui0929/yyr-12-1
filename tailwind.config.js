/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        stone: {
          50: '#f5f2ed',
          100: '#e8dfd0',
          200: '#d4c9b5',
          300: '#b8a98f',
          400: '#9d8d72',
          500: '#7d6f58',
          600: '#5c5040',
          700: '#443b30',
          800: '#2d2a26',
          900: '#1a1815',
          950: '#0f0e0c',
        },
        copper: {
          50: '#faf3e3',
          100: '#f0e0b8',
          200: '#e5c985',
          300: '#d4a853',
          400: '#c4903a',
          500: '#a87728',
          600: '#8a5e1e',
          700: '#6b4818',
          800: '#4d3312',
          900: '#2e1f0b',
        },
        moss: {
          50: '#eef5e8',
          100: '#d4e5c5',
          200: '#b5d29c',
          300: '#8db96e',
          400: '#6a9d4a',
          500: '#5a7247',
          600: '#485c38',
          700: '#38482c',
          800: '#283520',
          900: '#192014',
        },
        terracotta: {
          50: '#fbeee9',
          100: '#f3d4c8',
          200: '#e9b39f',
          300: '#dc8c70',
          400: '#c9694c',
          500: '#b5533a',
          600: '#94402d',
          700: '#723123',
          800: '#512319',
          900: '#30150f',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Lora', 'serif'],
      },
      boxShadow: {
        'stone-inset': 'inset 2px 2px 4px rgba(0,0,0,0.4), inset -1px -1px 2px rgba(255,255,255,0.05)',
        'stone-raised': '2px 2px 8px rgba(0,0,0,0.5), -1px -1px 2px rgba(255,255,255,0.05)',
        'copper-glow': '0 0 12px rgba(212, 168, 83, 0.4), 0 0 4px rgba(212, 168, 83, 0.6)',
      },
      backgroundImage: {
        'stone-texture': "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noise\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"4\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%\" height=\"100%\" filter=\"url(%23noise)\" opacity=\"0.08\"/%3E%3C/svg%3E')",
      },
    },
  },
  plugins: [],
};

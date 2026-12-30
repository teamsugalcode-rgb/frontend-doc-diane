import type { Config } from 'tailwindcss';

// Doc Diane Clinic palette: the desktop app's green on white
const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17251B', // primary text
        muted: '#56665B', // secondary text
        line: '#DDE7DF', // borders
        cream: '#F8FBF8', // app background
        forest: {
          950: '#12331C', // sidebar
          800: '#1F5630', // active nav
        },
        brand: {
          50: '#EFF8F0', // hover tint
          100: '#DCEFDF',
          200: '#B7DDBD',
          400: '#5FB46C', // focus rings
          500: '#2E7D32', // buttons, chips
          600: '#276A2B', // green text on white, hover
          700: '#1B5E20',
        },
        ok: { 50: '#E7F3EE', 200: '#B9DCCB', 600: '#1E6B4E', 700: '#155A40' },
        warn: { 50: '#FEF6E0', 200: '#F2D58A', 600: '#B7791F', 700: '#7A5106' },
        danger: { 50: '#FDECEA', 600: '#B42318' },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

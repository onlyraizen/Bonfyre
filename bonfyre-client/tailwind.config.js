/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Discord-inspired palette
        discord: {
          'primary': '#5865f2',     // blurple (accent)
          'green': '#23a559',       // online status
          'yellow': '#f0b232',      // idle
          'red': '#f23f43',         // dnd / danger
          'bg-darkest': '#1e1f22',  // far-left server bar
          'bg-dark': '#2b2d31',     // channel sidebar
          'bg-main': '#313338',     // main content panel
          'bg-input': '#383a40',    // input fields
          'bg-hover': '#404249',    // hover states
          'text-primary': '#f2f3f5',
          'text-secondary': '#b5bac1',
          'text-muted': '#80848e',
          'border': '#3f4147',
        },
      },
      fontFamily: {
        sans: ['gg sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
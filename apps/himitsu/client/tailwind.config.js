/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* override the default blue palette with the new roxo profundo scheme */
        blue: {
          50: '#F5E1B9',        // bege papel antigo as a light neutral
          500: '#4B2E83',       // roxo profundo (primary base)
          600: '#3a246a',       // darker variant
          700: '#2c1b53'        // even darker for hover states
        },
        /* keep primary alias for convenience (mirrors blue) */
        primary: {
          50: '#F5E1B9',
          500: '#4B2E83',
          600: '#3a246a',
          700: '#2c1b53'
        },
        /* additional palette colors for later use */
        'azul-noite': '#1C1F4A',
        'preto-suave': '#2B2B2B',
        'dourado-discreto': '#C2A85D',
        'bege-papel-antigo': '#F5E1B9'
      }
    },
  },
  plugins: [],
}
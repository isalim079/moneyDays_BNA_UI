/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./App.tsx", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        mint: {
          pale: '#BFEFEF',
          light: '#BADCAB',
          DEFAULT: '#9DE7CA',
          medium: '#67DABF',
          dark: '#438C89',
        },
      },
    },
  },
  plugins: [],
};

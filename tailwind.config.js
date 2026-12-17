const designSystem = require('./js/tailwind-config.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...designSystem,
  content: ['./index.html', './js/**/*.js'],
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
};

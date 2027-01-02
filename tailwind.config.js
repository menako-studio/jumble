/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        atkinson: ['"Atkinson Hyperlegible Next"', 'Verdana', 'sans-serif'],
      },
      // Kertas potong
      colors: {
        siang: '#A8DCEB',
        sore: '#F2A65A',
        subuh: '#B7B2E3',
        nila: '#22346B',
        kapur: '#FFFFFF',
        daun: '#2F7D5B',
        'daun-muda': '#8FD3A6',
        kunyit: '#F2B233',
        rumput: '#9CCB8A',
        tanah: '#EBC48E',
        siluet: '#2B6480', // sama dengan SILHOUETTE di components/scene/paper.ts
        seragam: '#C9303E', // hanya di gambar, tidak pernah berarti salah
      },
    },
  },
  plugins: [
    // HP mendatar: pendek tetapi cukup lebar untuk dua kolom (di bawah 640px susun kata tidak muat).
      // Bukan `screens`, supaya `max-lg:` tetap jalan.
    ({ addVariant }) =>
      addVariant('datar', '@media (orientation: landscape) and (max-height: 500px) and (min-width: 640px)'),
  ],
}

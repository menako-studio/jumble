import { createContext, useContext } from 'react';

/** Sudah sampai mana kegiatan di panggungnya, dalam langkah. 0 berarti diam. */
export const Beat = createContext(0);

/** Ayunan 0 ke 1 dan kembali, satu kali tiap dua langkah. */
export const useSwing = () => (1 - Math.cos(Math.PI * useContext(Beat))) / 2;

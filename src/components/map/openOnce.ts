import type { MouseEvent } from 'react';

/** Ketukan kedua bisa tiba sebelum lembarnya tampil. Tanpa ini alamatnya masuk riwayat dua kali dan X harus diketuk dua kali. */
export function openOnce(e: MouseEvent) {
  if (window.location.search) e.preventDefault();
}

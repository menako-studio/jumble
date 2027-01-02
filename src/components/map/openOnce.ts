import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Apakah alamatnya memuat lembar. Parameter lain, misalnya dari tautan yang dibagikan, tidak dihitung. */
export function hasSheet(search: string): boolean {
  return /[?&](profil|pilih|hari-ini)=/.test(search);
}

/** Ketukan kedua bisa tiba sebelum lembarnya tampil. Tanpa ini alamatnya masuk riwayat dua kali dan X harus diketuk dua kali. */
export function openOnce(e: MouseEvent) {
  if (hasSheet(window.location.search)) e.preventDefault();
}

/**
 * Menutup lembar yang dibuka lewat alamat, sehingga tombol kembali di HP menutupnya juga.
 * `opened`: lembar yang sedang terbuka.
 */
export function useSheetClose(opened: string | undefined) {
  const navigate = useNavigate();
  const location = useLocation();
  // Tombol tutup masih bisa diketuk selama lembarnya memudar; mundur dua kali akan keluar dari peta.
  const closing = useRef(false);
  useEffect(() => {
    if (opened) closing.current = false;
  }, [opened, location.key]);
  return () => {
    // Alamatnya dibaca saat itu juga: kalau tombol kembali sudah menutup lembarnya, jangan mundur lagi.
    if (closing.current || !hasSheet(window.location.search)) return;
    closing.current = true;
    if (location.state?.fromMap) navigate(-1);
    else navigate('/lessons', { replace: true });
  };
}

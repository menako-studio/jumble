import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Ketukan kedua bisa tiba sebelum lembarnya tampil. Tanpa ini alamatnya masuk riwayat dua kali dan X harus diketuk dua kali. */
export function openOnce(e: MouseEvent) {
  if (window.location.search) e.preventDefault();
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
    if (closing.current) return;
    closing.current = true;
    if (location.state?.fromMap) navigate(-1);
    else navigate('/lessons', { replace: true });
  };
}

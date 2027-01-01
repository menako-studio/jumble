// localStorage yang tidak pernah melempar. Mode privat, kuota habis, atau pemblokiran hanya berarti tidak tersimpan.

export function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** `false` berarti tidak tersimpan. */
export function writeItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Tidak bisa dihapus berarti juga tidak bisa dibaca.
  }
}

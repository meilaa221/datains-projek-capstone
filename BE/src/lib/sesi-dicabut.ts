// Daftar token yang sudah dicabut (logout) sebelum masa berlakunya habis. Disimpan di memori proses dan
// dibersihkan sendiri saat token kedaluwarsa. Bila backend dimulai ulang daftar ini kosong lagi, tetapi
// token tetap tidak berlaku setelah kata sandi diganti atau akun dinonaktifkan (dicek di lib/auth.ts).

const dicabut = new Map<string, number>();

export function cabutToken(jti: string, expiresAt: number) {
  const sekarang = Date.now();
  for (const [kunci, habis] of dicabut) if (habis <= sekarang) dicabut.delete(kunci);
  dicabut.set(jti, expiresAt);
}

export function tokenDicabut(jti: string) {
  const habis = dicabut.get(jti);
  return habis !== undefined && habis > Date.now();
}

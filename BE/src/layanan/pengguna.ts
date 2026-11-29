import { cekKataSandi, PERAN, peranLabel, type Pengguna, type PenggunaInput } from "@/shared/pengguna";
import { listPengguna } from "@/lib/pengguna";
import { hashPassword } from "@/lib/admin-session";
import { catat } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/require-admin";

type Hasil = { error: string } | { pengguna: Pengguna[]; pesan: string };

async function selesai(pesan: string): Promise<Hasil> {
  return { pengguna: await listPengguna(), pesan };
}

function bersihkan(input: PenggunaInput, wajibPassword: boolean) {
  const nama = String(input?.nama ?? "").trim().slice(0, 120);
  const email = String(input?.email ?? "").trim().toLowerCase().slice(0, 150);
  const password = String(input?.password ?? "");
  if (!nama || !email) return { error: "Nama lengkap dan email wajib diisi." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Format email tidak valid." };
  if (email === process.env.ADMIN_USERNAME?.toLowerCase()) return { error: "Email ini dipakai akun superadmin cadangan di .env." };
  if (!(PERAN as readonly string[]).includes(input.peran)) return { error: "Peran tidak dikenal." };
  const lemah = wajibPassword || password ? cekKataSandi(password, email) : null;
  if (lemah) return { error: lemah };
  return {
    data: {
      nama,
      email,
      telepon: String(input.telepon ?? "").trim().slice(0, 40),
      unit: String(input.unit ?? "").trim().slice(0, 150),
      peran: input.peran,
      aktif: Boolean(input.aktif),
    },
    password,
  };
}

export async function tambahPengguna(input: PenggunaInput): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const bersih = bersihkan(input, true);
  if ("error" in bersih) return { error: bersih.error! };
  if (await prisma.pengguna.findUnique({ where: { email: bersih.data.email } })) return { error: "Email tersebut sudah terdaftar." };

  await prisma.pengguna.create({ data: { ...bersih.data, passwordHash: hashPassword(bersih.password) } });
  await catat("Menambah pengguna", { objek: `${bersih.data.nama} (${peranLabel[bersih.data.peran]})`, jenis: "pengguna", sesi });
  return selesai(`${bersih.data.nama} terdaftar sebagai ${peranLabel[bersih.data.peran]}. Berikan email dan kata sandinya untuk login.`);
}

export async function ubahPengguna(id: string, input: PenggunaInput): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  const bersih = bersihkan(input, false);
  if ("error" in bersih) return { error: bersih.error! };
  const lama = await prisma.pengguna.findUnique({ where: { id } });
  if (!lama) return { error: "Pengguna tidak ditemukan." };
  const bentrok = await prisma.pengguna.findUnique({ where: { email: bersih.data.email } });
  if (bentrok && bentrok.id !== id) return { error: "Email tersebut sudah dipakai pengguna lain." };
  // Mencegah superadmin mengunci dirinya sendiri dari panel.
  if (sesi.id === id && (bersih.data.peran !== "SUPERADMIN" || !bersih.data.aktif)) {
    return { error: "Anda tidak bisa menurunkan peran atau menonaktifkan akun Anda sendiri." };
  }

  await prisma.pengguna.update({
    where: { id },
    data: { ...bersih.data, ...(bersih.password ? { passwordHash: hashPassword(bersih.password) } : {}) },
  });
  await catat(bersih.password ? "Mengubah pengguna & menyetel ulang kata sandi" : "Mengubah pengguna", {
    objek: bersih.data.nama,
    jenis: "pengguna",
    sesi,
  });
  return selesai(bersih.password ? "Perubahan disimpan dan kata sandi baru berlaku." : "Perubahan berhasil disimpan.");
}

export async function hapusPengguna(id: string): Promise<Hasil> {
  const sesi = await requireSuperadmin();
  if (sesi.id === id) return { error: "Anda tidak bisa menghapus akun Anda sendiri." };
  const dihapus = await prisma.pengguna.delete({ where: { id } }).catch(() => null);
  if (dihapus) await catat("Menghapus pengguna", { objek: dihapus.nama, jenis: "pengguna", sesi });
  return selesai(dihapus ? `${dihapus.nama} dihapus dan tidak bisa login lagi.` : "Pengguna sudah tidak ada.");
}

import { redirect } from "next/navigation";

// Menu Navigasi sudah digabung ke menu Halaman & Menu; alamat lama dialihkan ke sana.
export default function MenuNavigasiLama() {
  redirect("/superadmin/halaman");
}

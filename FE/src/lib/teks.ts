/** Huruf kecil tanpa tanda aksen, untuk pencarian yang tidak peka huruf besar/kecil. */
export const normalTeks = (teks: string) => teks.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Benar bila fokus sedang di kolom isian, agar pintasan keyboard tidak mengganggu orang mengetik. */
export const sedangMengetik = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

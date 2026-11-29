"use client";

import { useActionState, useState } from "react";
import { login } from "../actions";

const inputClassName =
  "w-full rounded-lg border border-[#d1d5db] bg-white px-4 py-2.5 font-manrope text-sm text-[#191c1d] placeholder:text-[#9ca3af] focus:border-[#005032] focus:outline-none focus:ring-2 focus:ring-[#005032]/15";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [lihat, setLihat] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const cekCaps = (event: React.KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState("CapsLock"));

  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className="font-manrope text-sm font-semibold text-[#374151]">Email atau username</span>
        <input
          // key: isian dipasang ulang dengan nilai terakhir setelah login gagal (React mengosongkan form setelah action).
          key={state?.username ?? ""}
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          autoFocus={!state?.username}
          defaultValue={state?.username ?? ""}
          placeholder="nama@kampus.ac.id"
          className={inputClassName}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="font-manrope text-sm font-semibold text-[#374151]">Kata sandi</span>
        <span className="relative">
          <input
            name="password"
            type={lihat ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus={Boolean(state?.username)}
            placeholder="••••••••"
            onKeyDown={cekCaps}
            onKeyUp={cekCaps}
            onBlur={() => setCapsLock(false)}
            className={`${inputClassName} pr-24`}
          />
          <button
            type="button"
            onClick={() => setLihat((nilai) => !nilai)}
            aria-pressed={lihat}
            aria-label={lihat ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 font-manrope text-xs font-semibold text-[#005032] hover:bg-[#f0fdf4]"
          >
            {lihat ? "Sembunyikan" : "Lihat"}
          </button>
        </span>
        {capsLock ? <span className="font-manrope text-xs text-[#b45309]">Caps Lock sedang menyala.</span> : null}
      </label>

      {state?.error ? (
        <p role="alert" className="rounded-lg bg-[#ffdad6] px-4 py-3 font-manrope text-xs leading-5 text-[#93000a]">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#003421] px-4 py-3 font-manrope text-sm font-bold text-white hover:bg-[#004d33] disabled:opacity-60"
      >
        {pending ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> : null}
        {pending ? "Memeriksa…" : "Masuk"}
      </button>

      <p className="text-center font-manrope text-xs leading-5 text-[#6b7280]">Lupa kata sandi? Hubungi Superadmin kampus untuk mengatur ulang akun Anda.</p>
    </form>
  );
}

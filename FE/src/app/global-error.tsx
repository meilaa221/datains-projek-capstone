"use client";

// Cadangan terakhir bila root layout sendiri gagal dirender: wajib berisi <html> dan <body> sendiri.
export default function GalatGlobal({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f9fafb", color: "#191c1d" }}>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ maxWidth: 480, textAlign: "center", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: "40px 32px" }}>
            <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>Datains sedang mengalami gangguan</h1>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: "#404943", margin: "0 0 20px" }}>
              Halaman tidak bisa dimuat. Coba lagi beberapa saat lagi.
              {error.digest ? <span style={{ display: "block", marginTop: 8, fontFamily: "monospace", fontSize: 12, color: "#9ca3af" }}>Kode galat: {error.digest}</span> : null}
            </p>
            <button
              type="button"
              onClick={() => retry()}
              style={{ background: "#003421", color: "#fff", border: 0, borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}

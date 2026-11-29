const legend = [
  { label: "Akreditasi Unggul", value: "78%", colorClass: "bg-emerald-900" },
  { label: "Akreditasi A", value: "15%", colorClass: "bg-blue-400" },
  { label: "Lainnya", value: "7%", colorClass: "bg-slate-200" },
];

export function AccreditationDonut() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-[#f1f5f9] bg-white p-8 drop-shadow-[0px_4px_2px_rgba(0,0,0,0.25)]">
      <h2 className="font-abhaya text-2xl leading-8 text-emerald-900">
        Distribusi Unggul
      </h2>
      <p className="pb-2 text-sm text-slate-400">
        Proporsi Prodi Terakreditasi Unggul
      </p>

      <div className="flex flex-1 items-center justify-center py-4">
        <div className="flex size-40 items-center justify-center rounded-full border-[16px] border-emerald-900">
          <div className="flex flex-col items-center">
            <span className="font-abhaya text-3xl text-emerald-900">78%</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.8px] text-slate-400">
              Total Prodi
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-8">
        {legend.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${item.colorClass}`} />
              <span className="text-xs font-medium text-slate-600">
                {item.label}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-900">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { updateBlock } from "@/app/superadmin/(panel)/halaman/actions";
import { CloseIcon, SaveIcon } from "@/components/shared/LineIcons";
import { EDITOR_SCHEMA } from "@/lib/blocks/editor-schema";
import { BLOCK_INFO, LEBAR_BLOK, LEBAR_LABEL, type BlockData, type BlockPropsMap, type LebarBlok } from "@/lib/blocks/types";
import { Modal } from "../Modal";
import { InertBlock, type CanvasData } from "./block-preview";
import { FieldEditor, inputClassName, labelClassName, type EditorContext } from "./FieldEditor";
import { TabelEditor } from "./TabelEditor";

export function BlockEditorModal({
  block,
  data,
  context,
  onClose,
  onSaved,
}: {
  block: BlockData;
  data: CanvasData;
  context: EditorContext;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [lebar, setLebar] = useState<LebarBlok>(block.lebar);
  const [props, setProps] = useState<Record<string, unknown>>(block.props as unknown as Record<string, unknown>);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const info = BLOCK_INFO[block.tipe];

  function save() {
    setError("");
    startSaving(async () => {
      const response = await updateBlock(block.id, lebar, props);
      if (response.error) {
        setError(response.error);
        return;
      }
      onSaved();
    });
  }

  return (
    <Modal open onClose={onClose} labelledBy="edit-blok-title" maxWidthClassName="max-w-[860px]">
      <div className="flex items-start justify-between gap-4 border-b border-[#e5e7eb] px-7 py-5">
        <div>
          <p className="font-inter text-xs font-semibold text-[#006b44]">Edit Blok</p>
          <h2 id="edit-blok-title" className="font-inter text-lg font-bold text-[#191c1d]">
            {info.label}
          </h2>
          <p className="font-inter text-sm text-[#404943]">{info.deskripsi}</p>
        </div>
        <button type="button" aria-label="Tutup" onClick={onClose} className="rounded-lg border border-[#e5e7eb] p-1.5 text-[#404943] hover:bg-[#f2f4f5]">
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="grid max-h-[65vh] grid-cols-1 gap-4 overflow-y-auto px-7 py-5 sm:grid-cols-2">
        {info.usang ? (
          <p className="rounded-lg border border-[#fde68a] bg-[#fef3c7] px-4 py-3 font-inter text-sm text-[#92400e] sm:col-span-2">{info.usang}</p>
        ) : null}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClassName}>Pratinjau langsung</span>
          <div className="max-h-[280px] overflow-auto rounded-lg border border-[#e5e7eb] bg-[#f7f9f8] p-4">
            <InertBlock block={{ ...block, lebar, props: props as unknown as BlockData["props"] }} data={data} />
          </div>
        </div>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClassName}>Lebar blok di layar lebar</span>
          <select value={lebar} onChange={(event) => setLebar(event.target.value as LebarBlok)} className={inputClassName}>
            {LEBAR_BLOK.map((value) => (
              <option key={value} value={value}>
                {LEBAR_LABEL[value]}
              </option>
            ))}
          </select>
        </label>

        {block.tipe === "tabel" ? (
          <TabelEditor
            props={props as unknown as BlockPropsMap["tabel"]}
            onChange={(next) => setProps(next as unknown as Record<string, unknown>)}
            context={context}
          />
        ) : (
          <FieldEditor fields={EDITOR_SCHEMA[block.tipe]} values={props} onChange={setProps} context={context} />
        )}
      </div>

      {error ? (
        <p role="alert" className="mx-7 mb-3 rounded-lg bg-[#fee2e2] px-4 py-2 font-inter text-sm text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end gap-3 border-t border-[#e5e7eb] bg-[#eff4ff] px-7 py-4">
        <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 font-inter text-sm font-medium text-[#005032] hover:underline">
          Batal
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={save}
          className="flex items-center gap-2 rounded-lg bg-[#003421] px-6 py-2.5 font-inter text-sm font-semibold text-white hover:bg-[#004d33] disabled:opacity-60"
        >
          <SaveIcon className="size-4" />
          {saving ? "Menyimpan..." : "Simpan Blok"}
        </button>
      </div>
    </Modal>
  );
}

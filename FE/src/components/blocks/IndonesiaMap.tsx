"use client";

import { useState } from "react";
import { blockCardClassName } from "./block-utils";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";

const GEO_URL = "/maps/indonesia-provinces.json";

interface ProvinceDatum {
  name: string;
  value: number;
}

interface IndonesiaMapProps {
  data: ProvinceDatum[];
  judul: string;
  keterangan: string;
}

const buckets = [
  { min: 5000, colorClassName: "#1e3a5f", label: "> 5.000" },
  { min: 1000, colorClassName: "#2f6f9f", label: "1.000 - 5.000" },
  { min: 100, colorClassName: "#7fb3d9", label: "100 - 1.000" },
  { min: 0, colorClassName: "#dbe9f5", label: "< 100" },
];

function colorFor(value: number | undefined) {
  if (value === undefined) return "#eef2f5";
  const bucket = buckets.find((b) => value >= b.min);
  return bucket?.colorClassName ?? "#eef2f5";
}

export function IndonesiaMap({ data, judul, keterangan }: IndonesiaMapProps) {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([118, -2]);

  const valueByName = new Map(data.map((d) => [d.name, d.value]));

  return (
    <div className={`${blockCardClassName} relative p-4`}>
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#191c1d]">{judul}</h3>
          {keterangan ? <p className="text-sm text-slate-500">{keterangan}</p> : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Perbesar peta"
            onClick={() => setZoom((z) => Math.min(z * 1.5, 8))}
            className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500"
          >
            +
          </button>
          <button
            type="button"
            aria-label="Perkecil peta"
            onClick={() => setZoom((z) => Math.max(z / 1.5, 1))}
            className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500"
          >
            −
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg bg-[#f4f8fb]">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [118, -2], scale: 1050 }}
          width={800}
          height={330}
          style={{ width: "100%", height: "auto" }}
        >
          <ZoomableGroup
            zoom={zoom}
            center={center}
            onMoveEnd={({ coordinates, zoom: z }) => {
              setCenter(coordinates);
              setZoom(z);
            }}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const name = geo.properties.PROVINSI as string;
                  const value = valueByName.get(name);
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={colorFor(value)}
                      stroke="#ffffff"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: "none" },
                        hover: { outline: "none", opacity: 0.85 },
                        pressed: { outline: "none" },
                      }}
                    >
                      <title>
                        {name}
                        {value !== undefined ? `: ${value.toLocaleString("id-ID")} mahasiswa` : ""}
                      </title>
                    </Geography>
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </div>

      <div className="absolute bottom-6 right-6 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        <p className="pb-2 text-xs font-bold text-[#191c1d]">SEBARAN MAHASISWA</p>
        <div className="flex flex-col gap-1.5">
          {buckets.map((b) => (
            <div key={b.label} className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: b.colorClassName }}
              />
              <span className="text-xs text-slate-600">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

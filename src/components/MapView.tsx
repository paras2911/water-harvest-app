"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Alternative, TOPSISRank } from "@/lib/mcdm";

// Fix default marker icons (Leaflet + Next.js issue)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const RANK_COLORS = ["#f59e0b", "#94a3b8", "#b45309", "#3b82f6", "#10b981", "#8b5cf6", "#f43f5e", "#ec4899"];

function createRankIcon(rank: number) {
  const color = RANK_COLORS[rank - 1] ?? "#64748b";
  return L.divIcon({
    html: `
      <div style="
        width: 36px;
        height: 36px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        background: ${color};
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        display: flex; align-items: center; justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: 800;
          font-size: 13px;
          font-family: 'Space Grotesk', sans-serif;
          display: block;
          line-height: 1;
          margin-top: 2px;
        ">${rank}</span>
      </div>
    `,
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

function MapAutoFit({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 8);
      return;
    }
    const bounds = L.latLngBounds(positions.map((p) => L.latLng(p[0], p[1])));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, positions]);
  return null;
}

interface MapViewProps {
  alternatives: Alternative[];
  ranking: TOPSISRank[];
}

export default function MapView({ alternatives, ranking }: MapViewProps) {
  const validAlts = alternatives.filter(
    (a) => a.latitude && a.longitude && Math.abs(a.latitude) > 0.001
  );

  const positions: [number, number][] = validAlts.map((a) => [
    a.latitude ?? 0,
    a.longitude ?? 0,
  ]);

  const center: [number, number] =
    positions.length > 0
      ? [
          positions.reduce((s, p) => s + p[0], 0) / positions.length,
          positions.reduce((s, p) => s + p[1], 0) / positions.length,
        ]
      : [23.5, 77.5];

  return (
    <div className="map-container">
      <MapContainer
        center={center}
        zoom={7}
        style={{ height: "100%", width: "100%", borderRadius: "16px" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapAutoFit positions={positions} />
        {validAlts.map((alt) => {
          const rankInfo = ranking.find((r) => r.alternativeId === alt.id);
          const rank = rankInfo?.rank ?? 99;
          return (
            <Marker
              key={alt.id}
              position={[alt.latitude ?? 0, alt.longitude ?? 0]}
              icon={createRankIcon(rank)}
            >
              <Popup>
                <div style={{ fontFamily: "'Inter', sans-serif", minWidth: 200 }}>
                  <div style={{
                    fontWeight: 700,
                    fontSize: 14,
                    marginBottom: 4,
                    color: RANK_COLORS[rank - 1] ?? "#64748b",
                  }}>
                    #{rank} — {alt.name}
                  </div>
                  {rankInfo && (
                    <>
                      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>
                        TOPSIS Score: <strong style={{ color: "#3b82f6" }}>{(rankInfo.score * 100).toFixed(3)}%</strong>
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>
                        d⁺ = {rankInfo.distanceToBest.toFixed(4)} | d⁻ = {rankInfo.distanceToWorst.toFixed(4)}
                      </div>
                    </>
                  )}
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>
                    📍 {alt.latitude?.toFixed(4)}, {alt.longitude?.toFixed(4)}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

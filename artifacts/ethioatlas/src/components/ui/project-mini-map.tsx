import { useEffect, useRef } from "react";
import L from "leaflet";

interface Props {
  latitude: number;
  longitude: number;
  projectName: string;
  categoryName?: string | null;
}

const CAT_COLORS: Record<string, string> = {
  "Corridor Development":  "#3b82f6",
  "Heritage & Culture":    "#f59e0b",
  "Tourism":               "#10b981",
  "Investment":            "#eab308",
  "Infrastructure & Energy": "#a855f7",
  "Urban Renewal":         "#ec4899",
  "River & Water":         "#06b6d4",
  "Science & Innovation":  "#6366f1",
  "Housing":               "#f97316",
};

function makeMarkerIcon(color: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 24 14 24S28 23.333 28 14C28 6.268 21.732 0 14 0z"
        fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="5" fill="white" opacity="0.9"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -38],
  });
}

export function ProjectMiniMap({ latitude, longitude, projectName, categoryName }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const color = CAT_COLORS[categoryName ?? ""] ?? "#e07820";

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    const marker = L.marker([latitude, longitude], {
      icon: makeMarkerIcon(color),
    }).addTo(map);

    marker.bindPopup(
      `<div style="font-size:13px; font-weight:600; max-width:180px; line-height:1.3">${projectName}</div>
       <div style="font-size:11px; color:#666; margin-top:2px">${categoryName ?? ""}</div>`,
      { offset: [0, -30] }
    );

    // Small attribution tucked away
    L.control.attribution({ position: "bottomright", prefix: "" }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [latitude, longitude, projectName, categoryName]);

  return <div ref={containerRef} className="w-full h-full" />;
}

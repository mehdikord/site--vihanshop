"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { SiteInfo } from "@/lib/settings";
import { cn } from "@/lib/utils";

const PIN_HTML = `
  <div class="vihan-pin">
    <span class="vihan-pin-pulse"></span>
    <span class="vihan-pin-pulse vihan-pin-pulse-2"></span>
    <span class="vihan-pin-body"></span>
  </div>`;

/** Interactive OpenStreetMap (Leaflet) tinted to the brand palette, with a pulsing shop pin. */
export function StoreMap({ className, site }: { className?: string; site: Pick<SiteInfo, "name" | "address"> }) {
  const container = useRef<HTMLDivElement>(null);

  const { lat, lng } = site.address;
  const name = site.name;

  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;

    void import("leaflet").then(({ default: L }) => {
      if (cancelled || !container.current) return;
      map = L.map(container.current, {
        center: [lat, lng],
        zoom: 16,
        zoomControl: false,
        // keep page scrolling natural; zoom with the buttons or pinch
        scrollWheelZoom: false,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      map.attributionControl.setPrefix(false);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.marker([lat, lng], {
        title: name,
        alt: `موقعیت ${name} روی نقشه`,
        icon: L.divIcon({ className: "", html: PIN_HTML, iconSize: [52, 52], iconAnchor: [26, 63] }),
      }).addTo(map);
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, name]);

  return (
    <div
      ref={container}
      dir="ltr"
      role="application"
      aria-label={`نقشه‌ی موقعیت ${site.name}: ${site.address.line}`}
      className={cn("vihan-map isolate h-full w-full bg-sand", className)}
    />
  );
}

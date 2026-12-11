import type { CityConfig } from "../../data/cityConfig";
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  Tooltip
} from "react-leaflet";
import { GitBranch } from "lucide-react";
import "leaflet/dist/leaflet.css";

import {
  MAP_PINS,
  INFRASTRUCTURE_CATEGORIES,
  type InfrastructureCategoryName
} from "../../data/civicfixData";

interface InfrastructureMapSectionProps {
  city: CityConfig;
  livePins: GeoPin[];
  latestPin: GeoPin | null;
  selectedCategory: InfrastructureCategoryName | null;
  onFilterChange: (
    category: InfrastructureCategoryName | null
  ) => void;
}

export interface GeoPin {
  submitted?: boolean;
  id: string;
  category: InfrastructureCategoryName;
  coordinates: [number, number];
  title: string;
  meta: string;
  status: string;
}

const DEMO_COORDINATES: Record<string, [number, number]> = {
  "CF-2048": [16.5050, 80.6470],
  "CF-2041": [16.5058, 80.6482],
  "CF-2035": [16.5100, 80.6520]
};

const GEO_PINS: GeoPin[] = [
  ...MAP_PINS.map(pin => ({
    ...pin,
    coordinates: DEMO_COORDINATES[pin.id],
    title: pin.id + " - " + pin.category + " incident",
  })),
  {
    id: "DEMO-W01",
    category: "Waste",
    coordinates: [16.5045, 80.6465],
    title: "Overflowing waste bin",
    meta: "Simulated waste collection complaint.",
    status: "AI Triaging"
  },
  {
    id: "DEMO-W02",
    category: "Water Infrastructure",
    coordinates: [16.5053, 80.6475],
    title: "Water supply pipe leakage",
    meta: "Simulated water infrastructure complaint.",
    status: "AI Triaging"
  },
  {
    id: "DEMO-P01",
    category: "Public Facilities",
    coordinates: [16.5080, 80.6420],
    title: "Damaged public bus shelter",
    meta: "Simulated public facility complaint.",
    status: "In Progress"
  }
];

const COLORS: Record<InfrastructureCategoryName, string> = {
  Roads: "#F59E0B",
  Waste: "#16A34A",
  Drainage: "#0D9488",
  Streetlights: "#DC2626",
  "Water Infrastructure": "#2563EB",
  "Public Facilities": "#9333EA", Unknown: "#6B7280"
};

function FocusComplaint({ pin }: { pin: GeoPin | null }) {
  const map = useMap();

  useEffect(() => {
    if (pin) {
      map.flyTo(pin.coordinates, 17, {
        duration: 0.8
      });
    }
  }, [map, pin]);

  return null;
}

export function InfrastructureMapSection({
  city,
  livePins,
  latestPin,
  selectedCategory,
  onFilterChange
}: InfrastructureMapSectionProps) {
  const [selectedPinId, setSelectedPinId] =
    useState("CF-2048");

  useEffect(() => {
    if (latestPin) setSelectedPinId(latestPin.id);
  }, [latestPin]);

  const cityPins: GeoPin[] = GEO_PINS.map(pin => ({
  ...pin,
  coordinates: [
    city.center[0] + pin.coordinates[0] - 16.5062,
    city.center[1] + pin.coordinates[1] - 80.6480
  ],
  title: pin.title + " - " + city.name,
}));

const visiblePins = [...livePins, ...cityPins].filter(
    pin => !selectedCategory ||
      pin.category === selectedCategory
  );

  const activePin =
    visiblePins.find(pin => pin.id === selectedPinId)
    || visiblePins[0];

  return (
    <section
      id="map-section"
      className="bg-light-surface border border-light-outline-variant rounded-md shadow-sm overflow-hidden scroll-mt-20"
    >
      <header className="px-3 py-3 sm:px-5 sm:py-4 border-b border-light-outline-variant">
        <h2 className="font-display text-lg sm:text-title-lg text-light-on-surface">
          Interactive Infrastructure Map
        </h2>

        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
          {city.name} demo area. Simulated incidents and session-submitted complaints.
        </p>

        <div className="flex flex-nowrap overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap sm:overflow-visible gap-1.5 sm:gap-2 mt-3 sm:mt-4">
          <button
            type="button"
            aria-pressed={selectedCategory === null}
            onClick={() => onFilterChange(null)}
            className={`shrink-0 whitespace-nowrap px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm ${
              selectedCategory === null
                ? "bg-teal-600 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            All
          </button>

          {INFRASTRUCTURE_CATEGORIES.map(category => (
            <button
              key={category.name}
              type="button"
              aria-pressed={selectedCategory === category.name}
              onClick={() => onFilterChange(category.name)}
              className={`flex items-center gap-2 shrink-0 whitespace-nowrap px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm ${
                selectedCategory === category.name
                  ? "bg-teal-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: COLORS[category.name] }}
              />
              {category.name}
            </button>
          ))}
        </div>
      </header>

      <div className="relative isolate h-[300px] sm:h-[460px]">
        <MapContainer
          key={city.name} center={city.center}
          zoom={city.zoom}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          <FocusComplaint pin={latestPin} />

          {visiblePins.map(pin => (
            <CircleMarker
              key={pin.id}
              center={pin.coordinates}
              radius={activePin?.id === pin.id ? 12 : 9}
              pathOptions={{
                color: "#FFFFFF",
                weight: 3,
                fillColor: COLORS[pin.category],
                fillOpacity: 0.95
              }}
              eventHandlers={{
                click: () => setSelectedPinId(pin.id)
              }}
            >
              <Tooltip>{pin.category} - Demo</Tooltip>

              <Popup>
                <div>
                  <strong>{pin.title}</strong>
                  <p>Complaint ID: {pin.id}</p>
                  <p>Category: {pin.category}</p>
                  <p>Latitude: {pin.coordinates[0]}</p>
                  <p>Longitude: {pin.coordinates[1]}</p>
                  <p>Status: {pin.status}</p>
                  <p>{pin.meta}</p>
                  <button
  type="button"
  className="rounded bg-teal-600 text-white px-3 py-2"
  onClick={async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(
        pin.coordinates.join(", ")
      );
      button.textContent = "Copied!";
    } catch {
      button.textContent = "Copy unavailable";
    }
  }}
>
  Copy Coordinates
</button>
<p>
  <small>
    {pin.submitted
      ? "User-submitted demo complaint"
      : "Simulated incident"}
  </small>
</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div className="p-3 sm:p-4 border-t border-light-outline-variant">
        {activePin ? (
          <div className="flex flex-wrap sm:flex-nowrap items-start gap-2 sm:gap-3">
            <div className="p-2 rounded bg-teal-50 text-teal-700">
              <GitBranch className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0 break-words">
              <p className="font-semibold text-light-on-surface">
                {activePin.title}
              </p>
              <p className="text-sm text-light-on-surface-variant">
                {activePin.meta}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {activePin.coordinates[0].toFixed(5)},
                {" "}
                {activePin.coordinates[1].toFixed(5)}
              </p>
            </div>

            <span className="text-xs bg-teal-50 text-teal-700 px-2 sm:px-3 py-1 rounded-full max-w-full break-words">
              {activePin.status}
            </span>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No incidents in this category.
          </p>
        )}
      </div>
    </section>
  );
}







"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icons
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const highlightIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

// Property data
const properties = [
  {
    id: 1,
    name: "Highway 120 Commercial Parcel",
    acres: 88.13,
    price: "Contact Agent",
    priceNum: 450000,
    lat: 37.8425,
    lng: -120.2280,
    description: "1,022 ft of commercial frontage on Highway 120, west of Groveland. Historic barn on property. Old Hetch Hetchy railroad right-of-way runs through.",
    zoning: "Commercial",
    highlights: ["Highway frontage", "Historic barn", "Railroad ROW"],
    source: "Tuolumne Homes",
  },
  {
    id: 2,
    name: "Neuman Ranch",
    acres: 472.72,
    price: "$2,350,000",
    priceNum: 2350000,
    lat: 37.8650,
    lng: -120.2850,
    description: "Beautiful multi-parcel property near Big Oak Flat and Groveland. In the heart of Tuolumne County gold country, short drive to Yosemite.",
    zoning: "Agricultural/Residential",
    highlights: ["Multi-parcel", "Gold country", "Near Big Oak Flat"],
    source: "LandWatch",
  },
  {
    id: 3,
    name: "Espinoza Ranch",
    acres: 835,
    price: "$4,150,000",
    priceNum: 4150000,
    lat: 37.8180,
    lng: -120.1950,
    description: "Massive 835-acre property on Corcoran Gray Rd. Just 45 minutes from Yosemite National Park. One of the largest available parcels in the area.",
    zoning: "Agricultural",
    highlights: ["835 acres", "45 min to Yosemite", "Largest parcel"],
    source: "LandSearch",
  },
  {
    id: 4,
    name: "Mixed-Use Highway 120",
    acres: 15,
    price: "$595,000",
    priceNum: 595000,
    lat: 37.8320,
    lng: -120.1890,
    description: "Mixed-use development opportunity on Highway 120 corridor. Commercial highway frontage with remainder zoned residential estate.",
    zoning: "Mixed Commercial/Residential",
    highlights: ["Mixed-use", "Highway frontage", "Development ready"],
    source: "Homes & Land",
  },
  {
    id: 5,
    name: "Highway 120 Vacant Land",
    acres: 29,
    price: "$300,000",
    priceNum: 300000,
    lat: 37.8510,
    lng: -120.2420,
    description: "Raw vacant land with highway access. Great entry point for land investment in the Yosemite gateway corridor.",
    zoning: "Residential",
    highlights: ["Entry price point", "Highway access", "29 acres"],
    source: "RE/MAX",
  },
  {
    id: 6,
    name: "Old Highway 120 Parcel",
    acres: 5,
    price: "$189,000",
    priceNum: 189000,
    lat: 37.8380,
    lng: -120.2100,
    description: "Located just off Old Highway 120 on scenic route to Yosemite. Breathtaking views, gentle rolling terrain. Perfect for dream home or private retreat.",
    zoning: "Residential",
    highlights: ["Views", "Rolling terrain", "Scenic route"],
    source: "Homes.com",
  },
];

// Highway 120 route (approximate)
const highway120Route: [number, number][] = [
  [37.8950, -120.3500], // West of Groveland
  [37.8750, -120.3100],
  [37.8550, -120.2700], // Groveland
  [37.8450, -120.2400],
  [37.8400, -120.2100],
  [37.8380, -120.1800],
  [37.8420, -120.1400],
  [37.8500, -120.1000],
  [37.8600, -120.0600], // Towards Big Oak Flat
  [37.8750, -120.0200],
  [37.8850, -119.9800], // Towards Yosemite entrance
];

// Points of interest
const landmarks = [
  { name: "Groveland", lat: 37.8494, lng: -120.2311, type: "town" },
  { name: "Big Oak Flat", lat: 37.8500, lng: -120.0150, type: "town" },
  { name: "Yosemite West Entrance", lat: 37.8867, lng: -119.8442, type: "park" },
  { name: "Rush Creek Lodge", lat: 37.8456, lng: -120.0789, type: "resort" },
  { name: "AutoCamp Yosemite", lat: 37.8380, lng: -120.1520, type: "resort" },
];

export default function PropertyMap() {
  const [selectedProperty, setSelectedProperty] = useState<typeof properties[0] | null>(null);
  const [filter, setFilter] = useState<"all" | "large" | "affordable">("all");

  const filteredProperties = properties.filter((p) => {
    if (filter === "large") return p.acres >= 50;
    if (filter === "affordable") return p.priceNum <= 300000;
    return true;
  });

  const center: [number, number] = [37.8450, -120.1800];

  const [showList, setShowList] = useState(false);

  return (
    <div className="h-screen w-full flex flex-col md:flex-row relative">
      {/* Mobile Toggle */}
      <button
        onClick={() => setShowList(!showList)}
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[1001] bg-emerald-700 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium"
      >
        {showList ? "Show Map" : `View List (${filteredProperties.length})`}
      </button>

      {/* Sidebar */}
      <div className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-96 bg-white border-r border-stone-200 flex-col overflow-hidden absolute md:relative inset-0 z-[1000] md:z-auto`}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200 bg-gradient-to-br from-emerald-800 to-emerald-900 text-white">
          <h1 className="text-xl font-semibold">Groveland Land Explorer</h1>
          <p className="text-emerald-200 text-sm mt-1">Highway 120 → Yosemite Corridor</p>
        </div>

        {/* Filters */}
        <div className="p-3 border-b border-stone-200 bg-stone-50">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                filter === "all" ? "bg-emerald-700 text-white" : "bg-white border border-stone-300 text-stone-600 hover:bg-stone-100"
              }`}
            >
              All ({properties.length})
            </button>
            <button
              onClick={() => setFilter("large")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                filter === "large" ? "bg-emerald-700 text-white" : "bg-white border border-stone-300 text-stone-600 hover:bg-stone-100"
              }`}
            >
              50+ Acres
            </button>
            <button
              onClick={() => setFilter("affordable")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                filter === "affordable" ? "bg-emerald-700 text-white" : "bg-white border border-stone-300 text-stone-600 hover:bg-stone-100"
              }`}
            >
              Under $300K
            </button>
          </div>
        </div>

        {/* Property List */}
        <div className="flex-1 overflow-y-auto">
          {filteredProperties.map((property) => (
            <div
              key={property.id}
              onClick={() => setSelectedProperty(property)}
              className={`p-4 border-b border-stone-100 cursor-pointer transition hover:bg-stone-50 ${
                selectedProperty?.id === property.id ? "bg-emerald-50 border-l-4 border-l-emerald-600" : ""
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-medium text-stone-900 text-sm">{property.name}</h3>
                <span className="text-emerald-700 font-semibold text-sm">{property.price}</span>
              </div>
              <div className="flex gap-3 text-xs text-stone-500 mb-2">
                <span>{property.acres} acres</span>
                <span>•</span>
                <span>{property.zoning}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {property.highlights.slice(0, 2).map((h) => (
                  <span key={h} className="px-2 py-0.5 bg-stone-100 rounded text-xs text-stone-600">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Stats Footer */}
        <div className="p-3 border-t border-stone-200 bg-stone-50 text-xs text-stone-500">
          <div className="flex justify-between">
            <span>Total acreage: {filteredProperties.reduce((a, p) => a + p.acres, 0).toLocaleString()}</span>
            <span>Avg: ~$5K/acre</span>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer center={center} zoom={11} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Highway 120 line */}
          <Polyline positions={highway120Route} color="#059669" weight={4} opacity={0.6} />

          {/* Property markers */}
          {filteredProperties.map((property) => (
            <Marker
              key={property.id}
              position={[property.lat, property.lng]}
              icon={selectedProperty?.id === property.id ? highlightIcon : defaultIcon}
              eventHandlers={{
                click: () => setSelectedProperty(property),
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <h3 className="font-semibold text-sm">{property.name}</h3>
                  <p className="text-emerald-700 font-medium">{property.price}</p>
                  <p className="text-xs text-stone-600 mt-1">{property.acres} acres • {property.zoning}</p>
                  <p className="text-xs text-stone-500 mt-2">{property.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Landmark markers */}
          {landmarks.map((landmark) => (
            <Marker
              key={landmark.name}
              position={[landmark.lat, landmark.lng]}
              icon={L.divIcon({
                className: "landmark-marker",
                html: `<div class="w-3 h-3 rounded-full ${
                  landmark.type === "park" ? "bg-green-500" : landmark.type === "resort" ? "bg-amber-500" : "bg-stone-400"
                } border-2 border-white shadow"></div>`,
                iconSize: [12, 12],
                iconAnchor: [6, 6],
              })}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{landmark.name}</strong>
                  <p className="text-xs text-stone-500 capitalize">{landmark.type}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3 text-xs z-[1000]">
          <div className="font-medium mb-2">Legend</div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-1 bg-emerald-600 rounded"></div>
              <span>Highway 120</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Yosemite Entrance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span>Existing Resorts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-stone-400"></div>
              <span>Towns</span>
            </div>
          </div>
        </div>

        {/* Selected Property Detail */}
        {selectedProperty && (
          <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white rounded-lg shadow-xl p-4 z-[1000]">
            <button
              onClick={() => setSelectedProperty(null)}
              className="absolute top-2 right-2 text-stone-400 hover:text-stone-600"
            >
              ✕
            </button>
            <h3 className="font-semibold text-lg pr-6">{selectedProperty.name}</h3>
            <p className="text-emerald-700 font-bold text-xl mt-1">{selectedProperty.price}</p>
            <div className="flex gap-4 mt-2 text-sm text-stone-600">
              <span>{selectedProperty.acres} acres</span>
              <span>~${Math.round(selectedProperty.priceNum / selectedProperty.acres).toLocaleString()}/acre</span>
            </div>
            <p className="text-sm text-stone-600 mt-3">{selectedProperty.description}</p>
            <div className="flex flex-wrap gap-1 mt-3">
              {selectedProperty.highlights.map((h) => (
                <span key={h} className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded text-xs font-medium">
                  {h}
                </span>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-stone-200 text-xs text-stone-500">
              Zoning: {selectedProperty.zoning} • Source: {selectedProperty.source}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

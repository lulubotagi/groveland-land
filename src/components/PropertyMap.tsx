"use client";

import { useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { properties, landmarks, marketStats, highway120Route, Property } from "@/data/properties";

// Icons
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const selectedIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const offMarketIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

const formatPrice = (price: number | null) => {
  if (!price) return "Off-Market";
  if (price >= 1000000) return `$${(price / 1000000).toFixed(1)}M`;
  return `$${(price / 1000).toFixed(0)}K`;
};

const getRiskColor = (risk: string) => {
  switch (risk) {
    case "Low": return "bg-green-100 text-green-800";
    case "Moderate": return "bg-yellow-100 text-yellow-800";
    case "Severe": return "bg-orange-100 text-orange-800";
    case "Extreme": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

const getScoreColor = (score: number) => {
  if (score >= 85) return "text-emerald-600";
  if (score >= 70) return "text-blue-600";
  if (score >= 55) return "text-yellow-600";
  return "text-gray-600";
};

export default function PropertyMap() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showList, setShowList] = useState(false);
  const [filters, setFilters] = useState({
    maxPrice: 500000,
    minAcres: 0,
    showOffMarket: true,
    showListed: true,
    maxFireRisk: "Extreme" as string,
  });
  const [sortBy, setSortBy] = useState<"score" | "price" | "acres" | "pricePerAcre">("score");

  const filteredProperties = useMemo(() => {
    return properties
      .filter((p) => {
        if (p.askingPrice && p.askingPrice > filters.maxPrice) return false;
        if (p.acres < filters.minAcres) return false;
        if (!filters.showOffMarket && p.status === "off-market") return false;
        if (!filters.showListed && p.status === "listed") return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "score": return b.opportunityScore - a.opportunityScore;
          case "price": return (a.askingPrice || a.estimatedValue) - (b.askingPrice || b.estimatedValue);
          case "acres": return b.acres - a.acres;
          case "pricePerAcre": return a.pricePerAcre - b.pricePerAcre;
          default: return 0;
        }
      });
  }, [filters, sortBy]);

  const center: [number, number] = [37.8450, -120.1800];

  return (
    <div className="h-screen w-full flex flex-col md:flex-row relative">
      {/* Mobile Toggle */}
      <button
        onClick={() => setShowList(!showList)}
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[1001] bg-emerald-700 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium"
      >
        {showList ? "📍 Show Map" : `📋 View List (${filteredProperties.length})`}
      </button>

      {/* Sidebar */}
      <div className={`${showList ? "flex" : "hidden"} md:flex w-full md:w-[420px] bg-white border-r border-stone-200 flex-col overflow-hidden absolute md:relative inset-0 z-[1000] md:z-auto`}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200 bg-gradient-to-br from-emerald-800 to-emerald-900 text-white">
          <h1 className="text-xl font-bold">🏔️ Groveland Land Intel</h1>
          <p className="text-emerald-200 text-sm mt-1">Highway 120 → Yosemite Corridor</p>
          <div className="flex gap-4 mt-2 text-xs text-emerald-300">
            <span>{filteredProperties.length} properties</span>
            <span>•</span>
            <span>Updated {marketStats.lastUpdated}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="p-3 border-b border-stone-200 bg-stone-50 space-y-3">
          <div className="flex gap-2 flex-wrap">
            <select
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
              className="px-2 py-1 rounded border border-stone-300 text-xs bg-white"
            >
              <option value={200000}>Under $200K</option>
              <option value={300000}>Under $300K</option>
              <option value={500000}>Under $500K</option>
              <option value={1000000}>Under $1M</option>
              <option value={5000000}>All Prices</option>
            </select>
            <select
              value={filters.minAcres}
              onChange={(e) => setFilters({ ...filters, minAcres: Number(e.target.value) })}
              className="px-2 py-1 rounded border border-stone-300 text-xs bg-white"
            >
              <option value={0}>Any Size</option>
              <option value={5}>5+ Acres</option>
              <option value={20}>20+ Acres</option>
              <option value={50}>50+ Acres</option>
              <option value={100}>100+ Acres</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-2 py-1 rounded border border-stone-300 text-xs bg-white"
            >
              <option value="score">Best Opportunity</option>
              <option value="price">Lowest Price</option>
              <option value="acres">Most Acres</option>
              <option value="pricePerAcre">Best $/Acre</option>
            </select>
          </div>
          <div className="flex gap-3 text-xs">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.showListed}
                onChange={(e) => setFilters({ ...filters, showListed: e.target.checked })}
                className="rounded"
              />
              <span className="text-blue-600">● Listed</span>
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.showOffMarket}
                onChange={(e) => setFilters({ ...filters, showOffMarket: e.target.checked })}
                className="rounded"
              />
              <span className="text-amber-600">● Off-Market</span>
            </label>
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
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${getScoreColor(property.opportunityScore)}`}>
                    {property.opportunityScore}
                  </span>
                  <h3 className="font-medium text-stone-900 text-sm">{property.name}</h3>
                </div>
                <span className={`font-semibold text-sm ${property.askingPrice ? "text-emerald-700" : "text-amber-600"}`}>
                  {formatPrice(property.askingPrice)}
                </span>
              </div>
              <div className="flex gap-2 text-xs text-stone-500 mb-2">
                <span>{property.acres} acres</span>
                <span>•</span>
                <span>${property.pricePerAcre.toLocaleString()}/acre</span>
                <span>•</span>
                <span>{property.distanceToYosemite}mi to Yosemite</span>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className={`px-1.5 py-0.5 rounded text-xs ${property.status === "listed" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                  {property.status === "listed" ? "Listed" : "Off-Market"}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-xs ${getRiskColor(property.fireRisk)}`}>
                  🔥 {property.fireRisk}
                </span>
                {property.daysOnMarket && property.daysOnMarket > 150 && (
                  <span className="px-1.5 py-0.5 rounded text-xs bg-purple-100 text-purple-700">
                    {property.daysOnMarket}d — Negotiate!
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Market Stats Footer */}
        <div className="p-3 border-t border-stone-200 bg-stone-50 text-xs">
          <div className="font-medium mb-1">📊 Market Insights</div>
          <div className="grid grid-cols-2 gap-x-4 text-stone-600">
            <span>Median: ${marketStats.medianPricePerAcre.toLocaleString()}/acre</span>
            <span>Avg DOM: {marketStats.averageDaysOnMarket} days</span>
            <span>Total listings: {marketStats.totalListings}</span>
            <span>Vacant land: {marketStats.vacantLandListings}</span>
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

          <Polyline positions={highway120Route} color="#059669" weight={4} opacity={0.6} />

          {filteredProperties.map((property) => (
            <Marker
              key={property.id}
              position={[property.lat, property.lng]}
              icon={
                selectedProperty?.id === property.id
                  ? selectedIcon
                  : property.status === "off-market"
                  ? offMarketIcon
                  : defaultIcon
              }
              eventHandlers={{ click: () => setSelectedProperty(property) }}
            >
              <Popup>
                <div className="min-w-[220px]">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-sm">{property.name}</h3>
                    <span className={`text-lg font-bold ${getScoreColor(property.opportunityScore)}`}>
                      {property.opportunityScore}
                    </span>
                  </div>
                  <p className="text-emerald-700 font-medium">{formatPrice(property.askingPrice)}</p>
                  <p className="text-xs text-stone-600 mt-1">
                    {property.acres} acres • ${property.pricePerAcre.toLocaleString()}/acre
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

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
                <strong>{landmark.name}</strong>
                <p className="text-xs text-stone-500 capitalize">{landmark.type}</p>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3 text-xs z-[1000]">
          <div className="font-medium mb-2">Legend</div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-5 bg-blue-500 rounded-sm"></div>
              <span>Listed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-5 bg-amber-500 rounded-sm"></div>
              <span>Off-Market</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Yosemite</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span>Resorts</span>
            </div>
          </div>
        </div>

        {/* Selected Property Detail */}
        {selectedProperty && (
          <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white rounded-lg shadow-xl z-[1000] max-h-[80vh] overflow-y-auto">
            <div className="p-4">
              <button
                onClick={() => setSelectedProperty(null)}
                className="absolute top-2 right-2 text-stone-400 hover:text-stone-600 text-xl"
              >
                ✕
              </button>
              
              <div className="flex items-start justify-between pr-6">
                <h3 className="font-bold text-lg">{selectedProperty.name}</h3>
                <div className={`text-2xl font-bold ${getScoreColor(selectedProperty.opportunityScore)}`}>
                  {selectedProperty.opportunityScore}
                  <span className="text-xs text-stone-400 block text-right">score</span>
                </div>
              </div>

              <p className="text-emerald-700 font-bold text-2xl mt-2">
                {formatPrice(selectedProperty.askingPrice)}
                {!selectedProperty.askingPrice && (
                  <span className="text-sm text-stone-500 font-normal ml-2">
                    (Est: {formatPrice(selectedProperty.estimatedValue)})
                  </span>
                )}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div className="bg-stone-50 rounded p-2">
                  <div className="text-lg font-semibold">{selectedProperty.acres}</div>
                  <div className="text-xs text-stone-500">Acres</div>
                </div>
                <div className="bg-stone-50 rounded p-2">
                  <div className="text-lg font-semibold">${(selectedProperty.pricePerAcre / 1000).toFixed(1)}K</div>
                  <div className="text-xs text-stone-500">Per Acre</div>
                </div>
                <div className="bg-stone-50 rounded p-2">
                  <div className="text-lg font-semibold">{selectedProperty.distanceToYosemite}</div>
                  <div className="text-xs text-stone-500">Mi to Park</div>
                </div>
              </div>

              <p className="text-sm text-stone-600 mt-4">{selectedProperty.description}</p>

              <div className="flex flex-wrap gap-1 mt-3">
                {selectedProperty.highlights.map((h) => (
                  <span key={h} className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded text-xs font-medium">
                    {h}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-stone-200">
                <div className="text-xs font-medium mb-2">Risk Assessment</div>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 rounded text-xs ${getRiskColor(selectedProperty.fireRisk)}`}>
                    🔥 Fire: {selectedProperty.fireRisk}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${getRiskColor(selectedProperty.floodRisk)}`}>
                    💧 Flood: {selectedProperty.floodRisk}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-stone-200">
                <div className="text-xs font-medium mb-2">Valuation</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-stone-500">Assessed Value:</span>
                    <span className="ml-1 font-medium">{formatPrice(selectedProperty.assessedValue)}</span>
                  </div>
                  <div>
                    <span className="text-stone-500">Est. Market:</span>
                    <span className="ml-1 font-medium">{formatPrice(selectedProperty.estimatedValue)}</span>
                  </div>
                  {selectedProperty.daysOnMarket && (
                    <div className="col-span-2">
                      <span className="text-stone-500">Days on Market:</span>
                      <span className="ml-1 font-medium">{selectedProperty.daysOnMarket} days</span>
                      {selectedProperty.daysOnMarket > 150 && (
                        <span className="ml-2 text-purple-600">— Room to negotiate!</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-stone-200 text-xs text-stone-500">
                <div className="flex justify-between">
                  <span>Zoning: {selectedProperty.zoning}</span>
                  <span>Source: {selectedProperty.source}</span>
                </div>
                {selectedProperty.sourceUrl && (
                  <a
                    href={selectedProperty.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 hover:underline mt-2 block"
                  >
                    View on {selectedProperty.source} →
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";

// Dynamically import map to avoid SSR issues with Leaflet
const PropertyMap = dynamic(() => import("@/components/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-full flex items-center justify-center bg-stone-100">
      <div className="text-stone-500">Loading map...</div>
    </div>
  ),
});

export default function Home() {
  return <PropertyMap />;
}

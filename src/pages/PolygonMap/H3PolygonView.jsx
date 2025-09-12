import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Polygon, useMap } from "react-leaflet";
import { useNavigate, useParams } from "react-router-dom";
import apiRequest from "../../lib/utils/apiInstance";

function FitBounds({ polygon }) {
  const map = useMap();
  useEffect(() => {
    if (polygon?.polygon?.length > 0) {
      map.fitBounds(polygon.polygon, { padding: [50, 50], maxZoom: 15 });
    }
  }, [map, polygon]);
  return null;
}

export default function H3PolygonView() {
  const { id } = useParams();
  const [polygon, setPolygon] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      const res = await apiRequest("GET", `h3/polygon/${id}`);
      const poly = res?.data?.data || res?.data;
      setPolygon(poly);
    }
    load();
  }, [id]);

  if (!polygon) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-screen">
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-green-800">View Polygon - {polygon.name}</h1>
          <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded hover:bg-gray-50">Back</button>
        </div>
        <div className="h-[70vh] w-full border rounded overflow-hidden">
          <MapContainer center={[20.5937, 78.9629]} zoom={4} className="h-full w-full">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            <FitBounds polygon={polygon} />
            <Polygon positions={polygon.polygon} pathOptions={{ color: "green", weight: 4, fillOpacity: 0.3 }} />
          </MapContainer>
        </div>
      </div>
    </div>
  );
}



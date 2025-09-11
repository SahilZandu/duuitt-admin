import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Popup,
  Marker,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import apiRequest from "../../lib/utils/apiInstance"; // adjust path
import L from "leaflet";

// ✅ Import marker images
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix default Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Optional: Emoji marker
const emojiIcon = new L.DivIcon({
  html: "📍",
  className: "",
  iconSize: [24, 24],
});

// Component to auto-fit bounds to polygons
const FitBounds = ({ polygons }) => {
  const map = useMap();

  useEffect(() => {
    if (polygons.length > 0) {
      const bounds = L.latLngBounds([]);
      polygons.forEach((poly) => {
        bounds.extend(poly.polygon.map(([lat, lng]) => [lat, lng]));
      });
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [polygons, map]);

  return null;
};

// Helper to calculate centroid
const getCentroid = (coords) => {
  if (!coords || coords.length === 0) return [0, 0];
  let latSum = 0,
    lngSum = 0;
  coords.forEach(([lat, lng]) => {
    latSum += lat;
    lngSum += lng;
  });
  return [latSum / coords.length, lngSum / coords.length];
};

const ViewH3Polygon = () => {
  const [polygons, setPolygons] = useState([]);

  useEffect(() => {
    fetchPolygons();
  }, []);

  async function fetchPolygons() {
    try {
      const response = await apiRequest("GET", "h3/polygons");
      console.log("API Response:", response);

      const data = response?.data?.data || response?.data || [];
      console.log("Parsed polygons:", data);

      setPolygons(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching polygons:", err);
    }
  }

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <MapContainer
        center={[20.5937, 78.9629]} // Default India center
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />

        {/* Auto-fit bounds to polygons */}
        <FitBounds polygons={polygons} />

        {polygons.map((poly) => {
          const centroid = getCentroid(poly.polygon);

          return (
            <React.Fragment key={poly._id?.$oid || poly._id}>
              {/* Polygon */}
              <Polygon
                positions={poly.polygon}
                pathOptions={{ color: "blue", fillOpacity: 0.3, weight: 2 }}
              >
                <Popup>
                  <b>{poly.name}</b> <br />
                  Resolution: {poly.resolution}
                  <br />
                  Hexagons: {poly.hexagons?.length || 0}
                </Popup>
              </Polygon>

              {/* Marker at centroid */}
              <Marker position={centroid} icon={emojiIcon}>
                <Popup>
                  📍 <b>{poly.name}</b>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default ViewH3Polygon;

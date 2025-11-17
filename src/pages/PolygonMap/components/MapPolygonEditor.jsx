import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Polygon, Marker, useMap, useMapEvents, GeoJSON, Polyline } from "react-leaflet";
import L from "leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";
import { toast } from "react-toastify";
import * as turf from "@turf/turf";

// Custom draggable icon
const dragIcon = new L.DivIcon({
  className: "custom-drag-icon",
  html: `<div style="width:14px;height:14px;border-radius:50%;background:red;border:2px solid white;"></div>`,
  iconSize: [14, 14],
});

// Boundary data sources
const BOUNDARY_SOURCES = {
  states: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson",
    nameField: "NAME_1",
    fallback: "https://raw.githubusercontent.com/datameet/maps/master/States/Admin2.geojson",
  },
  districts: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/district/india_district.geojson",
    nameField: "NAME_2",
    stateField: "NAME_1",
    fallback: "https://raw.githubusercontent.com/datameet/maps/master/Districts/Admin2.geojson",
  },
  subdistricts: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/subdistrict/india_subdistrict.geojson",
    nameField: "NAME_3",
    districtField: "NAME_2",
    stateField: "NAME_1",
  },
};

// Location fallback
const INDIA_LOCATIONS = {
  "Uttar Pradesh": { lat: 26.8467, lng: 80.9462, zoom: 7 },
  Maharashtra: { lat: 19.7515, lng: 75.7139, zoom: 7 },
  "Tamil Nadu": { lat: 11.1271, lng: 78.6569, zoom: 7 },
  Rajasthan: { lat: 27.0238, lng: 74.2179, zoom: 7 },
  Karnataka: { lat: 15.3173, lng: 75.7139, zoom: 7 },
  Gujarat: { lat: 22.2587, lng: 71.1924, zoom: 7 },
};

function geoJsonToLeafletCoords(coords) {
  if (!coords || !Array.isArray(coords)) return [];
  if (coords[0] && Array.isArray(coords[0])) {
    if (Array.isArray(coords[0][0])) {
      return coords[0].map((coord) => [coord[1], coord[0]]);
    } else {
      return coords.map((coord) => [coord[1], coord[0]]);
    }
  }
  return [];
}

function LocationSelector({ selectedState, selectedDistrict, onStateChange, onDistrictChange, availableStates, availableDistricts, isLoading, }) {
  return (
    <div className="mb-4 p-3 sm:p-4 bg-blue-50 border rounded-lg">
      <h4 className="font-medium text-gray-700 mb-3 text-sm sm:text-base">Location Selection</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-600 mb-1">Select State</label>
          <select value={selectedState} onChange={(e) => onStateChange(e.target.value)} disabled={isLoading} className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
            <option value="">Choose a state...</option>
            {availableStates.map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-600 mb-1">Select District</label>
          <select value={selectedDistrict} onChange={(e) => onDistrictChange(e.target.value)} disabled={!selectedState || isLoading} className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 text-sm">
            <option value="">Choose a district...</option>
            {availableDistricts.map((district) => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>
      </div>
      {isLoading && (
        <div className="mt-2 text-xs sm:text-sm text-blue-600 flex items-center">
          <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-blue-600 mr-2"></div>
          Loading boundary data...
        </div>
      )}
    </div>
  );
}

function isPointInPolygon(latlng, feature) {
  const pt = turf.point([latlng.lng, latlng.lat]);
  const geometry = feature.geometry;
  if (geometry.type === "Polygon") {
    return turf.booleanPointInPolygon(pt, geometry);
  }
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.some((poly) =>
      turf.booleanPointInPolygon(pt, { type: "Polygon", coordinates: poly })
    );
  }
  return false;
}

function ClickHandler({ onClick, onContextMenu, onAnchor, onShapeClick, onEraseAtLatLng, stateGeo, districtGeo, subdistrictGeo, autoCreateMode, selectedBoundaryType, eraseMode, }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      if (typeof onAnchor === "function") onAnchor(e.latlng);
      if (eraseMode && typeof onEraseAtLatLng === "function") {
        onEraseAtLatLng(e.latlng);
        return;
      }
      if (typeof onShapeClick === "function") {
        const consumed = onShapeClick(e.latlng);
        if (consumed) return;
      }
      let selectedBoundary = null;
      let boundaryType = null;

      if (!autoCreateMode) {
        if (subdistrictGeo && selectedBoundaryType === "subdistrict") {
          subdistrictGeo.features.some((feature) => {
            if (isPointInPolygon(e.latlng, feature)) {
              selectedBoundary = feature;
              boundaryType = "subdistrict";
              return true;
            }
            return false;
          });
        }
        if (!selectedBoundary && districtGeo && (selectedBoundaryType === "district" || selectedBoundaryType === "subdistrict")) {
          districtGeo.features.some((feature) => {
            if (isPointInPolygon(e.latlng, feature)) {
              selectedBoundary = feature;
              boundaryType = "district";
              return true;
            }
            return false;
          });
        }
        if (!selectedBoundary && stateGeo) {
          stateGeo.features.some((feature) => {
            if (isPointInPolygon(e.latlng, feature)) {
              selectedBoundary = feature;
              boundaryType = "state";
              return true;
            }
            return false;
          });
        }
        // In manual mode always add the exact clicked point, but pass boundary for naming
        onClick([lat, lng], selectedBoundary, null, null, boundaryType);
        return;
      }

      if (subdistrictGeo && selectedBoundaryType === "subdistrict") {
        subdistrictGeo.features.some((feature) => {
          if (isPointInPolygon(e.latlng, feature)) {
            selectedBoundary = feature;
            boundaryType = "subdistrict";
            return true;
          }
          return false;
        });
      }
      if (!selectedBoundary && districtGeo && selectedBoundaryType === "district") {
        districtGeo.features.some((feature) => {
          if (isPointInPolygon(e.latlng, feature)) {
            selectedBoundary = feature;
            boundaryType = "district";
            return true;
          }
          return false;
        });
      }
      if (!selectedBoundary && stateGeo && selectedBoundaryType === "state") {
        stateGeo.features.some((feature) => {
          if (isPointInPolygon(e.latlng, feature)) {
            selectedBoundary = feature;
            boundaryType = "state";
            return true;
          }
          return false;
        });
      }
      if (selectedBoundary && autoCreateMode) {
        let leafletCoords = [];
        if (selectedBoundary.geometry.type === "Polygon") {
          leafletCoords = geoJsonToLeafletCoords(selectedBoundary.geometry.coordinates[0]);
        } else if (selectedBoundary.geometry.type === "MultiPolygon") {
          leafletCoords = geoJsonToLeafletCoords(selectedBoundary.geometry.coordinates[0][0]);
        }
        if (leafletCoords.length > 0) {
          const boundaryName = selectedBoundary.properties?.NAME || selectedBoundary.properties?.name || `${boundaryType} Area`;
          onClick(null, selectedBoundary, leafletCoords, boundaryName, boundaryType);
          return;
        }
      }
      if (autoCreateMode) {
        toast.info("Click on a highlighted boundary area to auto-create polygon");
      }
    },
    contextmenu(e) {
      if (typeof onContextMenu === "function") {
        e.originalEvent.preventDefault();
        if (typeof onAnchor === "function") onAnchor(e.latlng);
        onContextMenu(e.latlng);
      }
    },
  });
  return null;
}

function MapFeatures({ polygon, mapCenter, mapZoom }) {
  const map = useMap();
  useEffect(() => {
    if (polygon.length > 0) {
      const isMobile = window.innerWidth < 640;
      map.fitBounds(polygon, { padding: isMobile ? [20, 20] : [50, 50], maxZoom: 15 });
    } else if (mapCenter) {
      map.setView(mapCenter, mapZoom || 10);
    }
  }, [polygon, mapCenter, mapZoom, map]);

  useEffect(() => {
    const provider = new OpenStreetMapProvider();
    const searchControl = new GeoSearchControl({
      provider,
      style: "bar",
      autoComplete: true,
      autoCompleteDelay: 250,
      showMarker: true,
      showPopup: true,
      retainZoomLevel: false,
    });
    map.addControl(searchControl);
    return () => map.removeControl(searchControl);
  }, [map]);
  return null;
}

function BoundaryLayers({ stateGeo, districtGeo, subdistrictGeo, selectedBoundaryType, onBoundaryClick, autoCreateMode, }) {
  const getLayerStyle = (type, isActive) => ({
    color: type === "state" ? "blue" : type === "district" ? "green" : "orange",
    weight: isActive ? 3 : 2,
    fillOpacity: autoCreateMode ? 0.15 : 0.08,
    className: autoCreateMode ? "cursor-pointer" : "",
    dashArray: isActive ? "0" : "4 4",
  });
  return (
    <>
      {stateGeo && selectedBoundaryType === "state" && (
        <GeoJSON data={stateGeo} style={getLayerStyle("state", true)} eventHandlers={autoCreateMode ? { click: (e) => { e.originalEvent.stopPropagation(); const feature = e.sourceTarget.feature; const leafletCoords = geoJsonToLeafletCoords(feature.geometry.coordinates[0]); const boundaryName = feature.properties?.[BOUNDARY_SOURCES.states.nameField] || feature.properties?.NAME || "State Area"; onBoundaryClick(feature, leafletCoords, boundaryName, "state"); }, } : {}} />
      )}
      {districtGeo && selectedBoundaryType === "district" && (
        <GeoJSON data={districtGeo} style={getLayerStyle("district", true)} eventHandlers={autoCreateMode ? { click: (e) => { e.originalEvent.stopPropagation(); const feature = e.sourceTarget.feature; const leafletCoords = geoJsonToLeafletCoords(feature.geometry.coordinates[0]); const boundaryName = feature.properties?.[BOUNDARY_SOURCES.districts.nameField] || feature.properties?.NAME || "District Area"; onBoundaryClick(feature, leafletCoords, boundaryName, "district"); }, } : {}} />
      )}
      {subdistrictGeo && selectedBoundaryType === "subdistrict" && (
        <GeoJSON data={subdistrictGeo} style={getLayerStyle("subdistrict", true)} eventHandlers={autoCreateMode ? { click: (e) => { e.originalEvent.stopPropagation(); const feature = e.sourceTarget.feature; const leafletCoords = geoJsonToLeafletCoords(feature.geometry.coordinates[0]); const boundaryName = feature.properties?.[BOUNDARY_SOURCES.subdistricts.nameField] || feature.properties?.NAME || "Sub-district Area"; onBoundaryClick(feature, leafletCoords, boundaryName, "subdistrict"); }, } : {}} />
      )}
    </>
  );
}

function ExistingPolygons({ polygons, selectedId, setSelectedId }) {
  return (
    <>
      {polygons.map((poly) => (
        <Polygon key={poly._id} positions={poly.polygon} pathOptions={{ color: poly._id === selectedId ? "red" : "blue", weight: poly._id === selectedId ? 4 : 2, }} eventHandlers={{ click: () => setSelectedId(poly._id), }} />
      ))}
    </>
  );
}

function DraggableMarker({ point, idx, updatePoint, onErase }) {
  const [line, setLine] = useState(null);
  return (
    <>
      <Marker position={point} draggable={true} icon={dragIcon} eventHandlers={{
        dragstart: (e) => { setLine([e.target.getLatLng(), e.target.getLatLng()]); },
        drag: (e) => { setLine([point, e.target.getLatLng()]); },
        dragend: (e) => { updatePoint(idx, e.target.getLatLng()); setLine(null); },
        click: () => { if (onErase) onErase(idx); },
      }} />
      {line && <Polyline positions={line} pathOptions={{ color: "red", weight: 2 }} />}
    </>
  );
}

export default function MapPolygonEditor({ form, setForm, polygons }) {
  const [selectedId, setSelectedId] = useState(null);
  const [autoCreateMode, setAutoCreateMode] = useState(false);
  const [selectedBoundaryType, setSelectedBoundaryType] = useState("district");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [stateGeo, setStateGeo] = useState(null);
  const [districtGeo, setDistrictGeo] = useState(null);
  const [subdistrictGeo, setSubdistrictGeo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(5);
  const [shapeSizeKm, setShapeSizeKm] = useState(5);
  const [anchorLatLng, setAnchorLatLng] = useState(null);
  const [appendShapes, setAppendShapes] = useState(false);
  const [activeShapeTool, setActiveShapeTool] = useState(null);
  const [eraseMode, setEraseMode] = useState(false);
  const [moveMode, setMoveMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [cutAreaMode, setCutAreaMode] = useState(false);

  let polygon = [];
  try {
    polygon = JSON.parse(form.polygon);
  } catch {
    polygon = [];
  }

  useEffect(() => { loadStateData(); }, []);
  useEffect(() => {
    if (selectedState) {
      loadDistrictData(selectedState);
      const stateLocation = INDIA_LOCATIONS[selectedState];
      if (stateLocation) {
        setMapCenter([stateLocation.lat, stateLocation.lng]);
        setMapZoom(stateLocation.zoom);
      }
    } else {
      setAvailableDistricts([]);
      setDistrictGeo(null);
    }
  }, [selectedState]);
  useEffect(() => {
    if (selectedDistrict && selectedState) {
      loadSubdistrictData(selectedState, selectedDistrict);
    } else {
      setSubdistrictGeo(null);
    }
  }, [selectedDistrict, selectedState]);

  async function loadStateData() {
    setIsLoading(true);
    try {
      let response = await fetch(BOUNDARY_SOURCES.states.url);
      if (!response.ok) {
        response = await fetch(BOUNDARY_SOURCES.states.fallback);
      }
      const data = await response.json();
      setStateGeo(data);
      const states = [...new Set(data.features.map((f) => f.properties?.[BOUNDARY_SOURCES.states.nameField] || f.properties?.NAME))].filter(Boolean).sort();
      setAvailableStates(states);
    } catch (err) {
      console.error("Failed to load state boundaries:", err);
      setAvailableStates(Object.keys(INDIA_LOCATIONS));
    }
    setIsLoading(false);
  }

  async function loadDistrictData(stateName) {
    setIsLoading(true);
    try {
      let response = await fetch(BOUNDARY_SOURCES.districts.url);
      if (!response.ok) {
        response = await fetch(BOUNDARY_SOURCES.districts.fallback);
      }
      const data = await response.json();
      const stateDistricts = data.features.filter((f) => f.properties?.[BOUNDARY_SOURCES.districts.stateField] === stateName || f.properties?.STATE === stateName || f.properties?.state === stateName);
      if (stateDistricts.length > 0) {
        const filteredGeoJSON = { type: "FeatureCollection", features: stateDistricts };
        setDistrictGeo(filteredGeoJSON);
        const districts = [...new Set(stateDistricts.map((f) => f.properties?.[BOUNDARY_SOURCES.districts.nameField] || f.properties?.NAME))].filter(Boolean).sort();
        setAvailableDistricts(districts);
      } else {
        setAvailableDistricts([]);
      }
    } catch (err) {
      console.error("Failed to load district boundaries:", err);
    }
    setIsLoading(false);
  }

  async function loadSubdistrictData(stateName, districtName) {
    setIsLoading(true);
    try {
      const response = await fetch(BOUNDARY_SOURCES.subdistricts.url);
      const data = await response.json();
      const subdistrictFeatures = data.features.filter((f) => {
        const props = f.properties || {};
        const stateMatch = props[BOUNDARY_SOURCES.subdistricts.stateField] === stateName || props.STATE === stateName || props.state === stateName || props.NAME_1 === stateName || props.ST_NM === stateName;
        const districtMatch = props[BOUNDARY_SOURCES.subdistricts.districtField] === districtName || props.DISTRICT === districtName || props.district === districtName || props.NAME_2 === districtName || props.DIST_NM === districtName;
        return stateMatch && districtMatch;
      });
      if (subdistrictFeatures.length > 0) {
        const filteredGeoJSON = { type: "FeatureCollection", features: subdistrictFeatures };
        setSubdistrictGeo(filteredGeoJSON);
      } else {
        setSubdistrictGeo(null);
      }
    } catch (err) {
      console.error("Failed to load sub-district boundaries:", err);
    }
    setIsLoading(false);
  }

  function updatePoint(index, newLatLng) {
    pushHistory();
    const updated = polygon.map((p, i) => (i === index ? [newLatLng.lat, newLatLng.lng] : p));
    setForm({ ...form, polygon: JSON.stringify(updated) });
  }

  function handleBoundaryClick(boundary, leafletCoords, boundaryName, boundaryType) {
    if (leafletCoords && leafletCoords.length > 0) {
      setForm({ ...form, name: boundaryName, polygon: JSON.stringify(leafletCoords) });
      toast.success(`Auto-created polygon for ${boundaryName} (${boundaryType})`);
    }
  }

  async function handleAddPoint(point, boundary, leafletCoords, boundaryName, boundaryType) {
    if (autoCreateMode && leafletCoords) {
      handleBoundaryClick(boundary, leafletCoords, boundaryName, boundaryType);
    } else if (boundary && !autoCreateMode) {
      const name = boundary.properties?.[BOUNDARY_SOURCES[boundaryType + "s"]?.nameField] || boundary.properties?.NAME || boundary.properties?.name || "Unknown Area";
      const newName = form.name || name;
      const updated = [...polygon, point];
      setForm({ ...form, name: newName, polygon: JSON.stringify(updated) });
      toast.success(`Added point in ${name}`);
    } else if (!autoCreateMode && point) {
      const updated = [...polygon, point];
      setForm({ ...form, polygon: JSON.stringify(updated) });
      toast.success(`Added point ${polygon.length + 1}`);
    }
  }

  function handleReset() { setForm({ ...form, polygon: "[]" }); }
  function handleStateChange(state) { setSelectedState(state); setSelectedDistrict(""); setSelectedBoundaryType("state"); }
  function handleDistrictChange(district) { setSelectedDistrict(district); setSelectedBoundaryType("district"); }
  useEffect(() => {
    if (selectedDistrict && selectedState) {
      const compositeName = `${selectedDistrict}, ${selectedState}`;
      if (!form.name || form.name.trim() === "" || form.name.includes("state") || form.name.includes("district")) {
        setForm({ ...form, name: compositeName });
      }
    } else if (selectedState && (!selectedDistrict)) {
      if (!form.name || form.name.trim() === "") {
        setForm({ ...form, name: selectedState });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, selectedDistrict]);

  function setPolygonFromLatLngs(latlngs) {
    if (!Array.isArray(latlngs) || latlngs.length < 3) {
      toast.error("Shape needs at least 3 points");
      return;
    }
    let base = [];
    try { base = JSON.parse(form.polygon); } catch { base = []; }
    const next = appendShapes && Array.isArray(base) && base.length > 0 ? [...base, ...latlngs] : latlngs;
    setForm({ ...form, polygon: JSON.stringify(next) });
  }

  function pushHistory() {
    setHistory((h) => [...h.slice(-49), form.polygon]);
  }
  function undo() {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setForm({ ...form, polygon: prev || "[]" });
      return h.slice(0, -1);
    });
  }

  function getOrigin() {
    if (anchorLatLng) return [anchorLatLng.lng, anchorLatLng.lat];
    return [mapCenter[1], mapCenter[0]];
  }

  function buildCircle() {
    try {
      const center = getOrigin(); // [lng,lat]
      const poly = turf.circle(center, shapeSizeKm, { steps: 64, units: "kilometers" });
      const coords = (poly?.geometry?.coordinates?.[0] || []).map((c) => [c[1], c[0]]);
      pushHistory();
      setPolygonFromLatLngs(coords);
      toast.success("Circle created");
    } catch (e) { console.error(e); toast.error("Failed to create circle"); }
  }

  function buildHexagon() {
    try {
      const bearings = [0, 60, 120, 180, 240, 300];
      const origin = getOrigin();
      const pts = bearings.map((b) => turf.destination(origin, shapeSizeKm, b, { units: "kilometers" }).geometry.coordinates);
      const latlngs = pts.map((p) => [p[1], p[0]]);
      pushHistory();
      setPolygonFromLatLngs(latlngs);
      toast.success("Hexagon created");
    } catch (e) { console.error(e); toast.error("Failed to create hexagon"); }
  }

  function buildTriangle() {
    try {
      const bearings = [90, 210, 330];
      const origin = getOrigin();
      const pts = bearings.map((b) => turf.destination(origin, shapeSizeKm, b, { units: "kilometers" }).geometry.coordinates);
      const latlngs = pts.map((p) => [p[1], p[0]]);
      pushHistory();
      setPolygonFromLatLngs(latlngs);
      toast.success("Triangle created");
    } catch (e) { console.error(e); toast.error("Failed to create triangle"); }
  }

  function buildRectangle() {
    try {
      const origin = getOrigin();
      const halfW = shapeSizeKm; // width/2 in km
      const halfH = shapeSizeKm * 0.6; // height/2 in km (slightly rectangular)
      const north = turf.destination(origin, halfH, 0, { units: "kilometers" }).geometry.coordinates;
      const south = turf.destination(origin, halfH, 180, { units: "kilometers" }).geometry.coordinates;
      const east = turf.destination(origin, halfW, 90, { units: "kilometers" }).geometry.coordinates;
      const west = turf.destination(origin, halfW, 270, { units: "kilometers" }).geometry.coordinates;
      const nw = [west[0], north[1]]; const ne = [east[0], north[1]]; const se = [east[0], south[1]]; const sw = [west[0], south[1]];
      const latlngs = [nw, ne, se, sw].map((p) => [p[1], p[0]]);
      pushHistory();
      setPolygonFromLatLngs(latlngs);
      toast.success("Rectangle created");
    } catch (e) { console.error(e); toast.error("Failed to create rectangle"); }
  }

  function featureNameMatches(props, type, name) {
    if (!props || !name) return false;
    if (type === "state") {
      return props[BOUNDARY_SOURCES.states.nameField] === name || props.NAME === name || props.STATE === name;
    }
    if (type === "district") {
      return props[BOUNDARY_SOURCES.districts.nameField] === name || props.NAME === name || props.DISTRICT === name;
    }
    return false;
  }

  function applySelectedBoundary() {
    let collection = null;
    let name = "";
    let type = selectedBoundaryType;
    if (type === "state") {
      collection = stateGeo;
      name = selectedState;
    } else if (type === "district") {
      collection = districtGeo;
      name = selectedDistrict;
    } else {
      toast.info("Pick a sub-district on the map to apply.");
      return;
    }
    if (!collection || !name) {
      toast.info("Select a state/district first.");
      return;
    }
    const feature = collection.features.find((f) => featureNameMatches(f.properties, type, name));
    if (!feature) {
      toast.error("Selected boundary not found in data.");
      return;
    }
    let leafletCoords = [];
    if (feature.geometry.type === "Polygon") {
      leafletCoords = geoJsonToLeafletCoords(feature.geometry.coordinates[0]);
    } else if (feature.geometry.type === "MultiPolygon") {
      leafletCoords = geoJsonToLeafletCoords(feature.geometry.coordinates[0][0]);
    }
    if (!leafletCoords.length) {
      toast.error("Boundary geometry invalid.");
      return;
    }
    const boundaryName = name;
    handleBoundaryClick(feature, leafletCoords, boundaryName, type);
  }

  function autoNameFromSelection() {
    if (selectedBoundaryType === "district" && selectedDistrict) {
      setForm({ ...form, name: selectedDistrict });
      toast.success("Name set from selected district");
      return;
    }
    if (selectedBoundaryType === "state" && selectedState) {
      setForm({ ...form, name: selectedState });
      toast.success("Name set from selected state");
      return;
    }
    toast.info("Select a state or district first");
  }

  async function autoNameFromLocation() {
    try {
      let lat = mapCenter[0];
      let lng = mapCenter[1];
      if (Array.isArray(polygon) && polygon.length >= 3) {
        const sum = polygon.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]);
        lat = sum[0] / polygon.length;
        lng = sum[1] / polygon.length;
      }
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
      const res = await fetch(url, { headers: { "Accept": "application/json" } });
      const data = await res.json();
      const addr = data?.address || {};
      const name = addr.suburb || addr.city || addr.town || addr.village || addr.district || addr.county || addr.state || data?.display_name;
      if (name) {
        setForm({ ...form, name });
        toast.success("Name set from location");
      } else {
        toast.info("Could not determine a name from location");
      }
    } catch (e) {
      console.error(e);
      toast.error("Reverse geocoding failed");
    }
  }

  return (
    <div>
      <LocationSelector selectedState={selectedState} selectedDistrict={selectedDistrict} onStateChange={handleStateChange} onDistrictChange={handleDistrictChange} availableStates={availableStates} availableDistricts={availableDistricts} isLoading={isLoading} />
      <div className="mb-4 p-3 sm:p-4 bg-gray-50 border rounded-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-3">
          <h4 className="font-medium text-gray-700 text-sm sm:text-base">Boundary Level</h4>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <input type="checkbox" checked={autoCreateMode} onChange={() => setAutoCreateMode(!autoCreateMode)} className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className={autoCreateMode ? "text-green-600" : "text-gray-600"}>{autoCreateMode ? "Auto" : "Manual"} Mode</span>
            </label>
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="text-gray-600">Level:</span>
              <select value={selectedBoundaryType} onChange={(e) => setSelectedBoundaryType(e.target.value)} className="px-2 sm:px-3 py-1 border border-gray-300 rounded text-xs sm:text-sm focus:ring-2 focus:ring-blue-500">
                <option value="state">State Level</option>
                <option value="district" disabled={!selectedState}>District Level</option>
              </select>
            </div>
            <button onClick={applySelectedBoundary} disabled={(selectedBoundaryType === "state" && !selectedState) || (selectedBoundaryType === "district" && !selectedDistrict)} className="px-2 sm:px-3 py-1 sm:py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50 text-xs sm:text-sm whitespace-nowrap w-full sm:w-auto">Use selected boundary</button>
          </div>
        </div>
        <p className="text-[10px] sm:text-xs text-gray-500">Use selected boundary will auto-create polygon for chosen State/District. For Sub-district, click a highlighted area on the map.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs sm:text-sm">
          <button onClick={autoNameFromSelection} className="px-2 sm:px-3 py-1 sm:py-2 border rounded hover:bg-gray-50">Auto name from selection</button>
          <button onClick={autoNameFromLocation} className="px-2 sm:px-3 py-1 sm:py-2 border rounded hover:bg-gray-50">Auto name from location</button>
          <button onClick={() => setForm({ ...form, name: "" })} className="px-2 sm:px-3 py-1 sm:py-2 border rounded hover:bg-gray-50">Reset name</button>
          <button onClick={() => { pushHistory(); handleReset(); }} className="px-2 sm:px-3 py-1 sm:py-2 border rounded hover:bg-gray-50">Reset polygon</button>
          <button onClick={undo} className="px-2 sm:px-3 py-1 sm:py-2 border rounded hover:bg-gray-50">Undo</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="text-gray-600">Shapes:</span>
          <input type="number" min={1} max={50} value={shapeSizeKm} onChange={(e) => setShapeSizeKm(Math.max(1, Number(e.target.value) || 1))} className="w-16 sm:w-20 px-2 py-1 border rounded text-xs sm:text-sm" />
          <span className="text-gray-500">km size</span>
          <button onClick={() => setActiveShapeTool("triangle") || buildTriangle()} className={`px-2 sm:px-3 py-1 border rounded hover:bg-gray-50 text-xs sm:text-sm ${activeShapeTool==="triangle"?"bg-gray-100":""}`}>Triangle</button>
          <button onClick={() => setActiveShapeTool("rectangle") || buildRectangle()} className={`px-2 sm:px-3 py-1 border rounded hover:bg-gray-50 text-xs sm:text-sm ${activeShapeTool==="rectangle"?"bg-gray-100":""}`}>Rectangle</button>
          <button onClick={() => setActiveShapeTool("circle") || buildCircle()} className={`px-2 sm:px-3 py-1 border rounded hover:bg-gray-50 text-xs sm:text-sm ${activeShapeTool==="circle"?"bg-gray-100":""}`}>Circle</button>
          <button onClick={() => setActiveShapeTool("hexagon") || buildHexagon()} className={`px-2 sm:px-3 py-1 border rounded hover:bg-gray-50 text-xs sm:text-sm ${activeShapeTool==="hexagon"?"bg-gray-100":""}`}>Hexagon</button>
          <label className="ml-0 sm:ml-2 inline-flex items-center gap-1 text-xs sm:text-sm"><input type="checkbox" checked={appendShapes} onChange={(e) => setAppendShapes(e.target.checked)} className="w-3 h-3 sm:w-4 sm:h-4" /> Append</label>
          <label className="ml-0 sm:ml-2 sm:ml-4 inline-flex items-center gap-1 text-xs sm:text-sm"><input type="checkbox" checked={eraseMode} onChange={(e) => setEraseMode(e.target.checked)} className="w-3 h-3 sm:w-4 sm:h-4" /> Erase points</label>
          <label className="ml-0 sm:ml-2 inline-flex items-center gap-1 text-xs sm:text-sm"><input type="checkbox" checked={moveMode} onChange={(e) => setMoveMode(e.target.checked)} className="w-3 h-3 sm:w-4 sm:h-4" /> Move polygon</label>
          {/* <label className="ml-2 inline-flex items-center gap-1"><input type="checkbox" checked={cutAreaMode} onChange={(e) => setCutAreaMode(e.target.checked)} /> Cut area (circle)</label> */}
        </div>
      </div>

      <div className="h-[400px] sm:h-[500px] md:h-[600px] w-full border rounded overflow-hidden mb-2 relative">
        <MapContainer center={mapCenter} zoom={mapZoom} className="h-full w-full" key={`${mapCenter[0]}-${mapCenter[1]}-${mapZoom}`}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <ClickHandler onClick={handleAddPoint} onAnchor={setAnchorLatLng} eraseMode={eraseMode} onEraseAtLatLng={(latlng)=>{
            if(!eraseMode) return;
            if(polygon.length<=3){ toast.info("Polygon needs at least 3 points"); return; }
            // remove nearest point to clicked location
            let nearestIdx = -1; let minDist = Infinity;
            polygon.forEach(([lat,lng],i)=>{
              const d = Math.hypot(lat - latlng.lat, lng - latlng.lng);
              if (d < minDist) { minDist = d; nearestIdx = i; }
            });
            if (nearestIdx >= 0) {
              pushHistory();
              const next = polygon.filter((_,i)=> i!==nearestIdx);
              setForm({ ...form, polygon: JSON.stringify(next) });
            }
          }} onShapeClick={(latlng)=>{
            if(cutAreaMode){
              try{
                if(!Array.isArray(polygon) || polygon.length < 3){ toast.info("Need a polygon with at least 3 points"); return true; }
                // Build circle polygon to subtract
                const center = [latlng.lng, latlng.lat];
                const hole = turf.circle(center, shapeSizeKm, {steps:64, units:"kilometers"});
                // Close the ring for turf
                const ring = polygon.map(([lat,lng])=>[lng,lat]);
                if(ring.length===0){ toast.info("No polygon points"); return true; }
                const first = ring[0];
                const closed = ring[ring.length-1][0]===first[0] && ring[ring.length-1][1]===first[1] ? ring : [...ring, first];
                const polyFeature = turf.polygon([closed]);
                const diff = turf.difference(polyFeature, hole);
                if(!diff || !diff.geometry){ toast.info("Cut area did not overlap polygon"); return true; }
                // flatten to outer ring (ignore holes for simplicity)
                let out = [];
                if(diff.geometry.type === 'Polygon'){
                  out = diff.geometry.coordinates[0].map(([lng2,lat2])=>[lat2,lng2]);
                }else if(diff.geometry.type === 'MultiPolygon'){
                  out = diff.geometry.coordinates[0][0].map(([lng2,lat2])=>[lat2,lng2]);
                }
                if(out.length>=3){ pushHistory(); setForm({ ...form, polygon: JSON.stringify(out) }); toast.success("Cut area removed"); }
              }catch(e){ console.error(e); toast.error("Cut failed"); }
              return true;
            }
            if(!activeShapeTool) return false;
            const origin = [latlng.lng, latlng.lat];
            try{
              if(activeShapeTool==="hexagon"){
                const bearings=[0,60,120,180,240,300];
                const pts=bearings.map((b)=>turf.destination(origin, shapeSizeKm, b, {units:"kilometers"}).geometry.coordinates);
                const latlngs=pts.map((p)=>[p[1],p[0]]);
                setPolygonFromLatLngs(latlngs);
                toast.success("Hexagon created at click");
              } else if(activeShapeTool==="circle"){
                const poly=turf.circle(origin, shapeSizeKm, {steps:64, units:"kilometers"});
                const coords=(poly?.geometry?.coordinates?.[0]||[]).map((c)=>[c[1],c[0]]);
                setPolygonFromLatLngs(coords);
                toast.success("Circle created at click");
              } else if(activeShapeTool==="triangle"){
                const bearings=[90,210,330];
                const pts=bearings.map((b)=>turf.destination(origin, shapeSizeKm, b, {units:"kilometers"}).geometry.coordinates);
                const latlngs=pts.map((p)=>[p[1],p[0]]);
                setPolygonFromLatLngs(latlngs);
                toast.success("Triangle created at click");
              } else if(activeShapeTool==="rectangle"){
                const halfW=shapeSizeKm; const halfH=shapeSizeKm*0.6;
                const north=turf.destination(origin, halfH, 0, {units:"kilometers"}).geometry.coordinates;
                const south=turf.destination(origin, halfH, 180, {units:"kilometers"}).geometry.coordinates;
                const east=turf.destination(origin, halfW, 90, {units:"kilometers"}).geometry.coordinates;
                const west=turf.destination(origin, halfW, 270, {units:"kilometers"}).geometry.coordinates;
                const nw=[west[0],north[1]]; const ne=[east[0],north[1]]; const se=[east[0],south[1]]; const sw=[west[0],south[1]];
                const latlngs=[nw,ne,se,sw].map((p)=>[p[1],p[0]]);
                setPolygonFromLatLngs(latlngs);
                toast.success("Rectangle created at click");
              }
              return true;
            }catch(e){console.error(e);} 
            return false;
          }} onContextMenu={(latlng) => {
            // Build hexagon at right-click location
            try {
              const bearings = [0, 60, 120, 180, 240, 300];
              const pts = bearings.map((b) => turf.destination([latlng.lng, latlng.lat], shapeSizeKm, b, { units: "kilometers" }).geometry.coordinates);
              const latlngs = pts.map((p) => [p[1], p[0]]);
              setPolygonFromLatLngs(latlngs);
              toast.success("Hexagon created at clicked point");
            } catch (e) { console.error(e); }
          }} stateGeo={stateGeo} districtGeo={districtGeo} subdistrictGeo={subdistrictGeo} autoCreateMode={autoCreateMode} selectedBoundaryType={selectedBoundaryType} />
          <MapFeatures polygon={polygon} mapCenter={mapCenter} mapZoom={mapZoom} />
          <BoundaryLayers stateGeo={stateGeo} districtGeo={districtGeo} subdistrictGeo={subdistrictGeo} selectedBoundaryType={selectedBoundaryType} onBoundaryClick={handleBoundaryClick} autoCreateMode={autoCreateMode} />
          {polygon.length > 0 && polygon.map((point, idx) => (
            <DraggableMarker key={idx} point={point} idx={idx} updatePoint={updatePoint} onErase={(index)=>{
              if(!eraseMode) return;
              if(polygon.length<=3){ toast.info("Polygon needs at least 3 points"); return; }
              try{ pushHistory(); }catch(_){ }
              const next = polygon.filter((_,i)=> i!==index);
              setForm({ ...form, polygon: JSON.stringify(next) });
            }} />
          ))}
          {polygon.length > 0 && (
            <Polygon positions={polygon} pathOptions={{ color: "green", weight: 3 }} eventHandlers={moveMode ? {
              mousedown: (e)=>{ e.originalEvent.preventDefault(); e.target._dragging = true; e.target._last = e.latlng; },
              mouseup:   (e)=>{ if (e.target._dragging){ e.target._dragging=false; } },
              mousemove: (e)=>{
                const layer = e.sourceTarget;
                if (!layer._dragging) return;
                const last = layer._last; const curr = e.latlng;
                const dLat = curr.lat - last.lat; const dLng = curr.lng - last.lng;
                layer._last = curr;
                const moved = polygon.map(([lat,lng])=>[lat + dLat, lng + dLng]);
                setForm({ ...form, polygon: JSON.stringify(moved) });
              }
            } : {}} />
          )}
          <ExistingPolygons polygons={polygons} selectedId={selectedId} setSelectedId={setSelectedId} />
        </MapContainer>
        <div className="absolute top-2 right-2 bg-white shadow rounded p-2 sm:p-3 flex flex-col space-y-2 w-[180px] sm:w-auto sm:min-w-[220px] max-h-[380px] sm:max-h-[580px] overflow-y-auto z-[1000]">
          <div className="border-b pb-2 mb-2">
            <label className="flex items-center space-x-2 text-xs sm:text-sm font-semibold">
              <input type="checkbox" checked={autoCreateMode} onChange={() => setAutoCreateMode(!autoCreateMode)} className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className={autoCreateMode ? "text-green-600" : "text-gray-600"}>Auto Create Mode</span>
            </label>
            <p className="text-[10px] sm:text-xs text-gray-500 mt-1">{autoCreateMode ? "Click boundaries to auto-create polygons" : "Manual polygon creation"}</p>
          </div>
          <div className="space-y-2">
            <button onClick={() => setAutoCreateMode(!autoCreateMode)} className={`w-full text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-2 rounded ${autoCreateMode ? "bg-green-100 text-green-600 hover:bg-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>{autoCreateMode ? "Disable Auto Create" : "Enable Auto Create"}</button>
            <button onClick={handleReset} className="w-full text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-2 bg-red-100 text-red-600 rounded hover:bg-red-200">Reset Polygon</button>
            {selectedState && (
              <button onClick={() => { const location = INDIA_LOCATIONS[selectedState]; if (location) { setMapCenter([location.lat, location.lng]); setMapZoom(location.zoom); } }} className="w-full text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">Center on {selectedState}</button>
            )}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-600 border-t pt-2">
            <div className="font-semibold mb-1">Statistics:</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between"><span>Polygon Points:</span><span className="font-medium">{polygon.length}</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Polygon Coordinates (Lat, Lng format)</label>
        <textarea placeholder="[[26.8467,80.9462],[26.9467,80.8462]]" value={form.polygon} onChange={(e) => setForm({ ...form, polygon: e.target.value })} className="w-full border border-gray-300 p-2 sm:p-3 rounded font-mono text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows={3} />
        {polygon.length > 0 && (
          <div className="text-[10px] sm:text-xs text-gray-500 mt-1">Current polygon has {polygon.length} points.{polygon.length >= 3 ? " ✓ Valid polygon" : " Need at least 3 points"}</div>
        )}
      </div>
    </div>
  );
}



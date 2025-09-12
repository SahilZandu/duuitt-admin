import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Marker,
  useMap,
  useMapEvents,
  GeoJSON,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";
import * as turf from "@turf/turf";

// ======================
// Custom draggable icon
// ======================
const dragIcon = new L.DivIcon({
  className: "custom-drag-icon",
  html: `<div style="width:14px;height:14px;border-radius:50%;background:red;border:2px solid white;"></div>`,
  iconSize: [14, 14],
});

// ======================
// Boundary Data Sources
// ======================
// Replace the BOUNDARY_SOURCES constant with this enhanced version:

const BOUNDARY_SOURCES = {
  // Indian States
  states: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson",
    nameField: "NAME_1",
    fallback:
      "https://raw.githubusercontent.com/datameet/maps/master/States/Admin2.geojson",
    fallback2:
      "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson", // Will need filtering
  },

  // Districts
  districts: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/district/india_district.geojson",
    nameField: "NAME_2",
    stateField: "NAME_1",
    fallback:
      "https://raw.githubusercontent.com/datameet/maps/master/Districts/Admin2.geojson",
    fallback2:
      "https://raw.githubusercontent.com/datameet/maps/master/Districts/2011/Admin2.geojson",
  },

  // Sub-districts/Areas with multiple sources
  subdistricts: {
    url: "https://raw.githubusercontent.com/geohacker/india/master/subdistrict/india_subdistrict.geojson",
    nameField: "NAME_3",
    districtField: "NAME_2",
    stateField: "NAME_1",
    fallback:
      "https://raw.githubusercontent.com/datameet/maps/master/SubDistricts/Admin3.geojson",
    fallback2:
      "https://raw.githubusercontent.com/datameet/maps/master/SubDistricts/2011/Admin3.geojson",
    // Additional property name variations to check
    nameFields: [
      "NAME_3",
      "NAME",
      "name",
      "SUB_DIST",
      "SUBDIST_NM",
      "C_CODE18_NAME",
    ],
    districtFields: ["NAME_2", "DISTRICT", "district", "DIST_NM", "DIST_NAME"],
    stateFields: ["NAME_1", "STATE", "state", "ST_NM", "STATE_NAME"],
  },
};

// ======================
// Location Data for India (fallback for major states/cities)
// ======================
const INDIA_LOCATIONS = {
  "Uttar Pradesh": { lat: 26.8467, lng: 80.9462, zoom: 7 },
  Maharashtra: { lat: 19.7515, lng: 75.7139, zoom: 7 },
  "Tamil Nadu": { lat: 11.1271, lng: 78.6569, zoom: 7 },
  Rajasthan: { lat: 27.0238, lng: 74.2179, zoom: 7 },
  Karnataka: { lat: 15.3173, lng: 75.7139, zoom: 7 },
  Gujarat: { lat: 22.2587, lng: 71.1924, zoom: 7 },
  "Andhra Pradesh": { lat: 15.9129, lng: 79.74, zoom: 7 },
  Telangana: { lat: 18.1124, lng: 79.0193, zoom: 8 },
  "West Bengal": { lat: 22.9868, lng: 87.855, zoom: 7 },
  "Madhya Pradesh": { lat: 22.9734, lng: 78.6569, zoom: 7 },
  // Districts
  Lucknow: { lat: 26.8467, lng: 80.9462, zoom: 10 },
  Mumbai: { lat: 19.076, lng: 72.8777, zoom: 11 },
  Chennai: { lat: 13.0827, lng: 80.2707, zoom: 11 },
  Bangalore: { lat: 12.9716, lng: 77.5946, zoom: 11 },
  Hyderabad: { lat: 17.385, lng: 78.4867, zoom: 11 },
  Chandigarh: { lat: 30.7333, lng: 76.7794, zoom: 12 },
};

// ======================
// Generic Modal
// ======================
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[95vw] max-w-[1400px] h-[95vh] overflow-y-auto shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ======================
// Delete Confirmation Modal
// ======================
function DeleteModal({ isOpen, onClose, onConfirm, polygonName }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-md shadow-lg w-full max-w-2xl">
        <div className="flex justify-between items-center border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Delete Polygon</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ×
          </button>
        </div>
        <div className="px-6 py-6 text-gray-700">
          <p>
            Are you sure you want to delete the polygon{" "}
            <span className="font-semibold text-red-600">"{polygonName}"</span>?
            This action cannot be undone.
          </p>
        </div>
        <div className="flex justify-end space-x-3 border-t px-6 py-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ======================
// Helper function to convert GeoJSON coordinates to Leaflet format
// ======================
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

// ======================
// Location Selector Component
// ======================
function LocationSelector({
  selectedState,
  selectedDistrict,
  onStateChange,
  onDistrictChange,
  availableStates,
  availableDistricts,
  isLoading,
}) {
  return (
    <div className="mb-4 p-4 bg-blue-50 border rounded-lg">
      <h4 className="font-medium text-gray-700 mb-3">Location Selection</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Select State
          </label>
          <select
            value={selectedState}
            onChange={(e) => onStateChange(e.target.value)}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Choose a state...</option>
            {availableStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Select District
          </label>
          <select
            value={selectedDistrict}
            onChange={(e) => onDistrictChange(e.target.value)}
            disabled={!selectedState || isLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          >
            <option value="">Choose a district...</option>
            {availableDistricts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="mt-2 text-sm text-blue-600 flex items-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
          Loading boundary data...
        </div>
      )}
    </div>
  );
}

// ======================
// Map Handlers
// ======================
// Replace the ClickHandler component with this fixed version:

// Helper: Check if point lies inside polygon
function isPointInPolygon(latlng, feature) {
  const lat = latlng.lat;
  const lng = latlng.lng;

  const geometry = feature.geometry;
  let polyCoords = [];

  if (geometry.type === "Polygon") {
    polyCoords = geometry.coordinates[0];
  } else if (geometry.type === "MultiPolygon") {
    polyCoords = geometry.coordinates[0][0];
  }

  const leafletPolygon = L.polygon(polyCoords.map((c) => [c[1], c[0]]));
  return leafletPolygon.getBounds().contains([lat, lng]);
}

// Helper: Convert GeoJSON → Leaflet coords

function ClickHandler({
  onClick,
  stateGeo,
  districtGeo,
  subdistrictGeo,
  autoCreateMode,
  selectedBoundaryType,
}) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      let selectedBoundary = null;
      let boundaryType = null;

      // ---------- Manual Mode ----------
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

        if (
          !selectedBoundary &&
          districtGeo &&
          (selectedBoundaryType === "district" ||
            selectedBoundaryType === "subdistrict")
        ) {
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

        if (selectedBoundary) {
          const bounds = L.geoJSON(selectedBoundary).getBounds();
          const center = bounds.getCenter();
          onClick(
            [center.lat, center.lng],
            selectedBoundary,
            null,
            null,
            boundaryType
          );
        } else {
          onClick([lat, lng], null, null, null, null);
        }
        return;
      }

      // ---------- Auto-create Mode ----------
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

      if (
        !selectedBoundary &&
        districtGeo &&
        selectedBoundaryType === "district"
      ) {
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
          leafletCoords = geoJsonToLeafletCoords(
            selectedBoundary.geometry.coordinates[0]
          );
        } else if (selectedBoundary.geometry.type === "MultiPolygon") {
          leafletCoords = geoJsonToLeafletCoords(
            selectedBoundary.geometry.coordinates[0][0]
          );
        }

        if (leafletCoords.length > 0) {
          const boundaryName =
            selectedBoundary.properties?.NAME ||
            selectedBoundary.properties?.name ||
            `${boundaryType} Area`;

          onClick(
            null,
            selectedBoundary,
            leafletCoords,
            boundaryName,
            boundaryType
          );
          return;
        }
      }

      if (autoCreateMode) {
        toast.info(
          "Click on a highlighted boundary area to auto-create polygon"
        );
      }
    },
  });

  return null;
}

function MapFeatures({ polygon, mapCenter, mapZoom }) {
  const map = useMap();

  useEffect(() => {
    if (polygon.length > 0) {
      map.fitBounds(polygon, {
        padding: [50, 50],
        maxZoom: 15,
      });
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

// ======================
// Enhanced Boundary Layer Renderer
// ======================
function BoundaryLayers({
  stateGeo,
  districtGeo,
  subdistrictGeo,
  selectedBoundaryType,
  onBoundaryClick,
  autoCreateMode,
}) {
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
        <GeoJSON
          data={stateGeo}
          style={getLayerStyle("state", true)}
          eventHandlers={
            autoCreateMode
              ? {
                  click: (e) => {
                    e.originalEvent.stopPropagation();
                    const feature = e.sourceTarget.feature;
                    const leafletCoords = geoJsonToLeafletCoords(
                      feature.geometry.coordinates[0]
                    );
                    const boundaryName =
                      feature.properties?.[BOUNDARY_SOURCES.states.nameField] ||
                      feature.properties?.NAME ||
                      "State Area";
                    onBoundaryClick(
                      feature,
                      leafletCoords,
                      boundaryName,
                      "state"
                    );
                  },
                }
              : {}
          }
        />
      )}

      {districtGeo && selectedBoundaryType === "district" && (
        <GeoJSON
          data={districtGeo}
          style={getLayerStyle("district", true)}
          eventHandlers={
            autoCreateMode
              ? {
                  click: (e) => {
                    e.originalEvent.stopPropagation();
                    const feature = e.sourceTarget.feature;
                    const leafletCoords = geoJsonToLeafletCoords(
                      feature.geometry.coordinates[0]
                    );
                    const boundaryName =
                      feature.properties?.[
                        BOUNDARY_SOURCES.districts.nameField
                      ] ||
                      feature.properties?.NAME ||
                      "District Area";
                    onBoundaryClick(
                      feature,
                      leafletCoords,
                      boundaryName,
                      "district"
                    );
                  },
                }
              : {}
          }
        />
      )}

      {subdistrictGeo && selectedBoundaryType === "subdistrict" && (
        <GeoJSON
          data={subdistrictGeo}
          style={getLayerStyle("subdistrict", true)}
          eventHandlers={
            autoCreateMode
              ? {
                  click: (e) => {
                    e.originalEvent.stopPropagation();
                    const feature = e.sourceTarget.feature;
                    const leafletCoords = geoJsonToLeafletCoords(
                      feature.geometry.coordinates[0]
                    );
                    const boundaryName =
                      feature.properties?.[
                        BOUNDARY_SOURCES.subdistricts.nameField
                      ] ||
                      feature.properties?.NAME ||
                      "Sub-district Area";
                    onBoundaryClick(
                      feature,
                      leafletCoords,
                      boundaryName,
                      "subdistrict"
                    );
                  },
                }
              : {}
          }
        />
      )}
    </>
  );
}

// ======================
// Existing Polygons Renderer
// ======================
function ExistingPolygons({ polygons, selectedId, setSelectedId }) {
  return (
    <>
      {polygons.map((poly) => (
        <Polygon
          key={poly._id}
          positions={poly.polygon}
          pathOptions={{
            color: poly._id === selectedId ? "red" : "blue",
            weight: poly._id === selectedId ? 4 : 2,
          }}
          eventHandlers={{
            click: () => setSelectedId(poly._id),
          }}
        />
      ))}
    </>
  );
}

// ======================
// Draggable Marker with Guideline
// ======================
function DraggableMarker({ point, idx, updatePoint }) {
  const [line, setLine] = useState(null);

  return (
    <>
      <Marker
        position={point}
        draggable={true}
        icon={dragIcon}
        eventHandlers={{
          dragstart: (e) => {
            setLine([e.target.getLatLng(), e.target.getLatLng()]);
          },
          drag: (e) => {
            setLine([point, e.target.getLatLng()]);
          },
          dragend: (e) => {
            updatePoint(idx, e.target.getLatLng());
            setLine(null);
          },
        }}
      />
      {line && (
        <Polyline positions={line} pathOptions={{ color: "red", weight: 2 }} />
      )}
    </>
  );
}

// ======================
// Enhanced Map Polygon Editor
// ======================
function MapPolygonEditor({ form, setForm, polygons }) {
  const [selectedId, setSelectedId] = useState(null);
  const [autoCreateMode, setAutoCreateMode] = useState(false);
  const [selectedBoundaryType, setSelectedBoundaryType] = useState("state");

  // Location state
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);

  // Boundary data
  const [stateGeo, setStateGeo] = useState(null);
  const [districtGeo, setDistrictGeo] = useState(null);
  const [subdistrictGeo, setSubdistrictGeo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Map centering
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // Default India center
  const [mapZoom, setMapZoom] = useState(5);

  let polygon = [];
  try {
    polygon = JSON.parse(form.polygon);
  } catch {
    polygon = [];
  }

  // Load initial boundary data
  useEffect(() => {
    loadStateData();
  }, []);

  // Load district data when state is selected
  useEffect(() => {
    if (selectedState) {
      loadDistrictData(selectedState);
      // Center map on selected state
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

  // Load subdistrict data when district is selected
  useEffect(() => {
    if (selectedDistrict && selectedState) {
      loadSubdistrictData(selectedState, selectedDistrict);
      // Center map on selected district
      const districtLocation = INDIA_LOCATIONS[selectedDistrict];
      if (districtLocation) {
        setMapCenter([districtLocation.lat, districtLocation.lng]);
        setMapZoom(districtLocation.zoom);
      }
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

      // Extract unique state names
      const states = [
        ...new Set(
          data.features.map(
            (f) =>
              f.properties?.[BOUNDARY_SOURCES.states.nameField] ||
              f.properties?.NAME
          )
        ),
      ]
        .filter(Boolean)
        .sort();
      setAvailableStates(states);

      toast.success("State boundary data loaded successfully");
    } catch (err) {
      console.error("Failed to load state boundaries:", err);
      toast.error("Failed to load state boundary data");
      // Fallback to hardcoded major states
      setAvailableStates(Object.keys(INDIA_LOCATIONS).slice(0, 10));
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

      // Filter districts for the selected state
      const stateDistricts = data.features.filter(
        (f) =>
          f.properties?.[BOUNDARY_SOURCES.districts.stateField] === stateName ||
          f.properties?.STATE === stateName ||
          f.properties?.state === stateName
      );

      if (stateDistricts.length > 0) {
        const filteredGeoJSON = {
          type: "FeatureCollection",
          features: stateDistricts,
        };
        setDistrictGeo(filteredGeoJSON);

        // Extract district names
        const districts = [
          ...new Set(
            stateDistricts.map(
              (f) =>
                f.properties?.[BOUNDARY_SOURCES.districts.nameField] ||
                f.properties?.NAME
            )
          ),
        ]
          .filter(Boolean)
          .sort();
        setAvailableDistricts(districts);

        toast.success(`Loaded ${districts.length} districts for ${stateName}`);
      } else {
        toast.warning(`No district data found for ${stateName}`);
        setAvailableDistricts([]);
      }
    } catch (err) {
      console.error("Failed to load district boundaries:", err);
      toast.error("Failed to load district boundary data");
    }
    setIsLoading(false);
  }

  // Replace the loadSubdistrictData function with this improved version:

  async function loadSubdistrictData(stateName, districtName) {
    setIsLoading(true);
    try {
      const response = await fetch(BOUNDARY_SOURCES.subdistricts.url);
      const data = await response.json();

      // More flexible filtering for subdistricts
      const subdistrictFeatures = data.features.filter((f) => {
        const props = f.properties || {};

        // Try multiple property name variations for state matching
        const stateMatch =
          props[BOUNDARY_SOURCES.subdistricts.stateField] === stateName ||
          props.STATE === stateName ||
          props.state === stateName ||
          props.NAME_1 === stateName ||
          props.ST_NM === stateName;

        // Try multiple property name variations for district matching
        const districtMatch =
          props[BOUNDARY_SOURCES.subdistricts.districtField] === districtName ||
          props.DISTRICT === districtName ||
          props.district === districtName ||
          props.NAME_2 === districtName ||
          props.DIST_NM === districtName;

        return stateMatch && districtMatch;
      });

      console.log(
        `Found ${subdistrictFeatures.length} sub-districts for ${stateName} - ${districtName}`
      );
      console.log("Sample properties:", subdistrictFeatures[0]?.properties);

      if (subdistrictFeatures.length > 0) {
        const filteredGeoJSON = {
          type: "FeatureCollection",
          features: subdistrictFeatures,
        };
        setSubdistrictGeo(filteredGeoJSON);
        toast.success(
          `Loaded ${subdistrictFeatures.length} sub-districts for ${districtName}`
        );
      } else {
        setSubdistrictGeo(null);
        // Try loading with just state filter as fallback
        const stateOnlyFeatures = data.features.filter((f) => {
          const props = f.properties || {};
          return (
            props[BOUNDARY_SOURCES.subdistricts.stateField] === stateName ||
            props.STATE === stateName ||
            props.state === stateName ||
            props.NAME_1 === stateName ||
            props.ST_NM === stateName
          );
        });

        if (stateOnlyFeatures.length > 0) {
          const stateGeoJSON = {
            type: "FeatureCollection",
            features: stateOnlyFeatures,
          };
          setSubdistrictGeo(stateGeoJSON);
          toast.info(
            `Showing all sub-districts in ${stateName} (${stateOnlyFeatures.length} found)`
          );
        } else {
          toast.info(`No sub-district data available for ${districtName}`);
        }
      }
    } catch (err) {
      console.error("Failed to load sub-district boundaries:", err);
      toast.warning("Sub-district data not available");
    }
    setIsLoading(false);
  }

  function updatePoint(index, newLatLng) {
    const updated = polygon.map((p, i) =>
      i === index ? [newLatLng.lat, newLatLng.lng] : p
    );
    setForm({ ...form, polygon: JSON.stringify(updated) });
  }

  function handleBoundaryClick(
    boundary,
    leafletCoords,
    boundaryName,
    boundaryType
  ) {
    if (leafletCoords && leafletCoords.length > 0) {
      setForm({
        ...form,
        name: boundaryName,
        polygon: JSON.stringify(leafletCoords),
      });
      toast.success(
        `Auto-created polygon for ${boundaryName} (${boundaryType})`
      );
    }
  }

  // Replace the handleAddPoint function with this improved version:

  async function handleAddPoint(
    point,
    boundary,
    leafletCoords,
    boundaryName,
    boundaryType
  ) {
    if (autoCreateMode && leafletCoords) {
      // Auto-create mode: replace entire polygon with boundary
      handleBoundaryClick(boundary, leafletCoords, boundaryName, boundaryType);
    } else if (boundary && !autoCreateMode) {
      // Manual mode with boundary detected: use boundary name but add single point
      const name =
        boundary.properties?.[
          BOUNDARY_SOURCES[boundaryType + "s"]?.nameField
        ] ||
        boundary.properties?.NAME ||
        boundary.properties?.name ||
        "Unknown Area";

      // If form name is empty, set it from boundary, otherwise keep existing name
      const newName = form.name || name;
      const updated = [...polygon, point];

      setForm({
        ...form,
        name: newName,
        polygon: JSON.stringify(updated),
      });

      toast.success(`Added point in ${name}`);
    } else if (!autoCreateMode && point) {
      // Manual mode: just add the point
      const updated = [...polygon, point];
      setForm({ ...form, polygon: JSON.stringify(updated) });
      toast.success(`Added point ${polygon.length + 1}`);
    }
  }

  function handleReset() {
    setForm({ ...form, polygon: "[]" });
  }

  function handleStateChange(state) {
    setSelectedState(state);
    setSelectedDistrict("");
    setSelectedBoundaryType("state");
  }

  function handleDistrictChange(district) {
    setSelectedDistrict(district);
    setSelectedBoundaryType("district");
  }

  return (
    <div>
      {/* Location Selector */}
      <LocationSelector
        selectedState={selectedState}
        selectedDistrict={selectedDistrict}
        onStateChange={handleStateChange}
        onDistrictChange={handleDistrictChange}
        availableStates={availableStates}
        availableDistricts={availableDistricts}
        isLoading={isLoading}
      />

      {/* Boundary Type Selector */}
      <div className="mb-4 p-4 bg-gray-50 border rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium text-gray-700">Boundary Level</h4>
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-600">Level:</label>
            <select
              value={selectedBoundaryType}
              onChange={(e) => setSelectedBoundaryType(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="state">State Level</option>
              <option value="district" disabled={!selectedState}>
                District Level
              </option>
              <option value="subdistrict" disabled={!selectedDistrict}>
                Sub-district Level
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-blue-500"></div>
            <span
              className={
                selectedBoundaryType === "state"
                  ? "font-semibold text-blue-600"
                  : "text-gray-500"
              }
            >
              State ({selectedState || "Select state"})
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-green-500"></div>
            <span
              className={
                selectedBoundaryType === "district"
                  ? "font-semibold text-green-600"
                  : "text-gray-500"
              }
            >
              District ({selectedDistrict || "Select district"})
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-orange-500"></div>
            <span
              className={
                selectedBoundaryType === "subdistrict"
                  ? "font-semibold text-orange-600"
                  : "text-gray-500"
              }
            >
              Sub-district
            </span>
          </div>
        </div>
      </div>

      <div className="h-[600px] w-full border rounded overflow-hidden mb-2 relative">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          className="h-full w-full"
          key={`${mapCenter[0]}-${mapCenter[1]}-${mapZoom}`}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          <ClickHandler
            onClick={handleAddPoint}
            stateGeo={stateGeo}
            districtGeo={districtGeo}
            subdistrictGeo={subdistrictGeo}
            autoCreateMode={autoCreateMode}
            selectedBoundaryType={selectedBoundaryType}
            onBoundaryTypeChange={setSelectedBoundaryType}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
          />

          <MapFeatures
            polygon={polygon}
            mapCenter={mapCenter}
            mapZoom={mapZoom}
          />

          <BoundaryLayers
            stateGeo={stateGeo}
            districtGeo={districtGeo}
            subdistrictGeo={subdistrictGeo}
            selectedBoundaryType={selectedBoundaryType}
            onBoundaryClick={handleBoundaryClick}
            autoCreateMode={autoCreateMode}
          />

          {/* Draggable Points */}
          {polygon.length > 0 &&
            polygon.map((point, idx) => (
              <DraggableMarker
                key={idx}
                point={point}
                idx={idx}
                updatePoint={updatePoint}
              />
            ))}

          {/* Current Polygon */}
          {polygon.length > 0 && (
            <Polygon
              positions={polygon}
              pathOptions={{ color: "green", weight: 3 }}
            />
          )}

          {/* Existing Polygons */}
          <ExistingPolygons
            polygons={polygons}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
          />
        </MapContainer>

        {/* Enhanced Control Panel */}
        <div className="absolute top-2 right-2 bg-white shadow rounded p-3 flex flex-col space-y-2 min-w-[220px] max-h-[580px] overflow-y-auto">
          <div className="border-b pb-2 mb-2">
            <label className="flex items-center space-x-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={autoCreateMode}
                onChange={() => setAutoCreateMode(!autoCreateMode)}
                className="w-4 h-4"
              />
              <span
                className={autoCreateMode ? "text-green-600" : "text-gray-600"}
              >
                Auto Create Mode
              </span>
            </label>
            <p className="text-xs text-gray-500 mt-1">
              {autoCreateMode
                ? "Click boundaries to auto-create polygons"
                : "Manual polygon creation"}
            </p>
          </div>

          {/* Location Info */}
          <div className="text-xs text-gray-600 border-b pb-2 mb-2">
            <div className="font-semibold mb-1">Current Selection:</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span>State:</span>
                <span className="font-medium text-blue-600">
                  {selectedState || "None"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>District:</span>
                <span className="font-medium text-green-600">
                  {selectedDistrict || "None"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Level:</span>
                <span className="font-medium text-purple-600">
                  {selectedBoundaryType}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <button
              onClick={() => setAutoCreateMode(!autoCreateMode)}
              className={`w-full text-xs px-3 py-2 rounded ${
                autoCreateMode
                  ? "bg-green-100 text-green-600 hover:bg-green-200"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {autoCreateMode ? "Disable Auto Create" : "Enable Auto Create"}
            </button>

            <button
              onClick={handleReset}
              className="w-full text-xs px-3 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
            >
              Reset Polygon
            </button>

            {selectedState && (
              <button
                onClick={() => {
                  const location = INDIA_LOCATIONS[selectedState];
                  if (location) {
                    setMapCenter([location.lat, location.lng]);
                    setMapZoom(location.zoom);
                  }
                }}
                className="w-full text-xs px-3 py-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
              >
                Center on {selectedState}
              </button>
            )}

            {selectedDistrict && (
              <button
                onClick={() => {
                  const location = INDIA_LOCATIONS[selectedDistrict];
                  if (location) {
                    setMapCenter([location.lat, location.lng]);
                    setMapZoom(location.zoom);
                  }
                }}
                className="w-full text-xs px-3 py-2 bg-green-100 text-green-600 rounded hover:bg-green-200"
              >
                Center on {selectedDistrict}
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="text-xs text-gray-600 border-t pt-2">
            <div className="font-semibold mb-1">Statistics:</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span>States Available:</span>
                <span className="font-medium">{availableStates.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Districts Available:</span>
                <span className="font-medium">{availableDistricts.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Polygon Points:</span>
                <span className="font-medium">{polygon.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="flex justify-between items-start mb-2">
        <div className="text-sm text-gray-600 flex-1 mr-4">
          <div className="font-medium mb-1">Instructions:</div>
          {autoCreateMode ? (
            <ul className="text-xs space-y-1">
              <li>• Select a state and district from dropdowns above</li>
              <li>• Choose boundary level (State/District/Sub-district)</li>
              <li>• Click on any boundary area to auto-create polygon</li>
              <li>• Drag red points to fine-tune the polygon</li>
            </ul>
          ) : (
            <ul className="text-xs space-y-1">
              <li>• Click anywhere on map to add polygon points</li>
              <li>• Click inside boundaries for auto-naming</li>
              <li>• Drag red points to adjust polygon shape</li>
              <li>• Enable Auto Create for boundary-based polygons</li>
            </ul>
          )}
        </div>

        <div className="flex flex-col space-y-2">
          <button
            onClick={() => setAutoCreateMode(!autoCreateMode)}
            className={`text-xs px-4 py-2 rounded whitespace-nowrap ${
              autoCreateMode
                ? "bg-green-100 text-green-600 hover:bg-green-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {autoCreateMode ? "Manual Mode" : "Auto Mode"}
          </button>
          <button
            onClick={handleReset}
            className="text-xs px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 whitespace-nowrap"
          >
            Reset Polygon
          </button>
        </div>
      </div>

      {/* Coordinate Display */}
      <div className="mb-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Polygon Coordinates (Lat, Lng format)
        </label>
        <textarea
          placeholder="[[26.8467,80.9462],[26.9467,80.8462]] - Click on map or boundaries to populate"
          value={form.polygon}
          onChange={(e) => setForm({ ...form, polygon: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={4}
        />
        {polygon.length > 0 && (
          <div className="text-xs text-gray-500 mt-1">
            Current polygon has {polygon.length} points.
            {polygon.length >= 3
              ? " ✓ Valid polygon"
              : " Need at least 3 points"}
          </div>
        )}
      </div>
    </div>
  );
}

// ======================
// Form Modal
// ======================
function FormModal({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
  isEditing,
  polygons,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Polygon" : "Create Polygon"}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Polygon Name
          </label>
          <input
            type="text"
            placeholder="e.g., Uttar Pradesh, Lucknow District, etc."
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Name will be auto-filled when clicking on boundaries
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            H3 Resolution Level
          </label>
          <select
            value={form.resolution}
            onChange={(e) =>
              setForm({ ...form, resolution: Number(e.target.value) })
            }
            className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value={6}>Resolution 6 (~36 km² avg area)</option>
            <option value={7}>Resolution 7 (~5.2 km² avg area)</option>
            <option value={8}>Resolution 8 (~0.74 km² avg area)</option>
            <option value={9}>Resolution 9 (~0.10 km² avg area)</option>
            <option value={10}>Resolution 10 (~0.015 km² avg area)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Higher resolution = smaller hexagons = more detailed coverage
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Polygon Area Selection
          </label>
          <MapPolygonEditor form={form} setForm={setForm} polygons={polygons} />
        </div>

        <div className="flex space-x-3 justify-end border-t pt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={!form.name || !form.polygon || form.polygon === "[]"}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isEditing ? "Update Polygon" : "Create Polygon"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ======================
// Polygon View Modal
// ======================
function PolygonViewModal({ isOpen, onClose, polygon, polygons }) {
  const [showAll, setShowAll] = useState(true);

  function FitBounds({ polygon }) {
    const map = useMap();
    useEffect(() => {
      if (polygon?.polygon?.length > 0) {
        map.fitBounds(polygon.polygon, {
          padding: [50, 50],
          maxZoom: 15,
        });
      }
    }, [map, polygon]);
    return null;
  }

  if (!isOpen || !polygon) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`View Polygon - ${polygon.name}`}
    >
      <div className="space-y-4">
        {/* Polygon Details */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-600">Name:</span>
              <div className="font-semibold">{polygon.name}</div>
            </div>
            <div>
              <span className="font-medium text-gray-600">Resolution:</span>
              <div className="font-semibold">{polygon.resolution}</div>
            </div>
            <div>
              <span className="font-medium text-gray-600">Points:</span>
              <div className="font-semibold">
                {polygon.polygon?.length || 0}
              </div>
            </div>
            <div>
              <span className="font-medium text-gray-600">Created:</span>
              <div className="font-semibold">
                {polygon.createdAt
                  ? new Date(polygon.createdAt).toLocaleDateString()
                  : "N/A"}
              </div>
            </div>
          </div>
        </div>

        {/* Map View */}
        <div className="h-[70vh] w-full border rounded overflow-hidden">
          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={4}
            className="h-full w-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            <FitBounds polygon={polygon} />

            {/* Main polygon */}
            <Polygon
              positions={polygon.polygon}
              pathOptions={{
                color: "green",
                weight: 4,
                fillOpacity: 0.3,
              }}
            />

            {/* Other polygons */}
            {showAll &&
              polygons
                .filter((p) => p._id !== polygon._id)
                .map((poly) => (
                  <Polygon
                    key={poly._id}
                    positions={poly.polygon}
                    pathOptions={{
                      color: "blue",
                      weight: 2,
                      opacity: 0.6,
                      fillOpacity: 0.1,
                    }}
                  />
                ))}
          </MapContainer>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <button
            onClick={() => setShowAll((prev) => !prev)}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            {showAll ? "Hide Other Polygons" : "Show Other Polygons"}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Close View
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ======================
// Main Component
// ======================
function MapH3Polygon() {
  const [polygons, setPolygons] = useState([]);
  const [form, setForm] = useState({ name: "", resolution: 9, polygon: "[]" });
  const [editId, setEditId] = useState(null);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);

  // search & pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  async function fetchPolygons() {
    try {
      const response = await apiRequest("GET", "h3/polygons");
      let polygonsData = response?.data?.data || response?.data || [];
      if (!Array.isArray(polygonsData)) polygonsData = [];
      setPolygons(
        polygonsData.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (err) {
      console.error("Error fetching polygons:", err);
      toast.error("Failed to fetch polygons");
      setPolygons([]);
    }
  }

  useEffect(() => {
    fetchPolygons();
  }, []);

  function resetForm() {
    setForm({ name: "", resolution: 9, polygon: "[]" });
    setEditId(null);
  }

  async function handleSubmit() {
    try {
      let parsedPolygon;
      try {
        parsedPolygon = JSON.parse(form.polygon);
        if (!Array.isArray(parsedPolygon) || parsedPolygon.length < 3)
          throw new Error("Polygon must have at least 3 points");
      } catch {
        toast.error(
          "Invalid polygon format. Need at least 3 points: [[lat,lng],[lat,lng],[lat,lng]]"
        );
        return;
      }

      const payload = {
        name: form.name,
        resolution: Number(form.resolution),
        polygon: parsedPolygon,
      };

      if (editId) {
        await apiRequest("PUT", `h3/polygon/${editId}`, payload);
        toast.success("Polygon updated successfully!");
      } else {
        await apiRequest("POST", "h3/polygon", payload);
        toast.success("Polygon created successfully!");
      }

      resetForm();
      setIsFormModalOpen(false);
      fetchPolygons();
    } catch (err) {
      console.error("Error saving polygon:", err);
      toast.error("Failed to save polygon. Please check your data.");
    }
  }

  async function handleDelete() {
    try {
      await apiRequest("DELETE", `h3/polygon/${deleteTarget.id}`);
      toast.success("Polygon deleted successfully!");
      setIsDeleteModalOpen(false);
      setDeleteTarget(null);
      fetchPolygons();
    } catch (err) {
      console.error("Error deleting polygon:", err);
      toast.error("Failed to delete polygon");
    }
  }

  function openCreateModal() {
    resetForm();
    setIsFormModalOpen(true);
  }

  function openEditModal(poly) {
    setForm({
      name: poly.name,
      resolution: poly.resolution,
      polygon: JSON.stringify(poly.polygon),
    });
    setEditId(poly._id);
    setIsFormModalOpen(true);
  }

  function openDeleteModal(poly) {
    setDeleteTarget({ id: poly._id, name: poly.name });
    setIsDeleteModalOpen(true);
  }

  function openViewModal(poly) {
    setViewTarget(poly);
    setIsViewModalOpen(true);
  }

  // search + pagination
  const filteredPolygons = polygons.filter((poly) =>
    poly.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredPolygons.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPolygons = filteredPolygons.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-screen">
      {/* Enhanced Header */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-green-800 mb-2">
              H3 Polygon Management System
            </h1>
            <p className="text-gray-600">
              Create and manage geographic polygons with location-based boundary
              selection for Indian states, districts, and sub-districts
            </p>
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <input
              type="text"
              placeholder="Search polygons..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={openCreateModal}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
              + Create New Polygon
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">
            {polygons.length}
          </div>
          <div className="text-gray-600 text-sm">Total Polygons</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {filteredPolygons.length}
          </div>
          <div className="text-gray-600 text-sm">Filtered Results</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round(
              polygons.reduce((acc, p) => acc + (p.resolution || 0), 0) /
                polygons.length
            ) || 0}
          </div>
          <div className="text-gray-600 text-sm">Avg Resolution</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-orange-600">
            {Math.round(
              polygons.reduce((acc, p) => acc + (p.polygon?.length || 0), 0) /
                polygons.length
            ) || 0}
          </div>
          <div className="text-gray-600 text-sm">Avg Points</div>
        </div>
      </div>

      {/* Enhanced Polygon List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b bg-gray-50 rounded-t-lg">
          <h2 className="text-xl font-semibold text-green-800">
            Polygon Database
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Manage your geographic polygon collection
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-green-100 text-green-700">
              <tr>
                <th className="text-left p-4 font-semibold">Polygon Name</th>
                <th className="text-left p-4 font-semibold">H3 Resolution</th>
                <th className="text-left p-4 font-semibold">Coverage Area</th>
                <th className="text-left p-4 font-semibold">Points Count</th>
                <th className="text-left p-4 font-semibold">Created Date</th>
                <th className="text-center p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPolygons.length > 0 ? (
                paginatedPolygons.map((poly, index) => (
                  <tr
                    key={poly._id}
                    className={`border-b hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-25"
                    }`}
                  >
                    <td className="p-4">
                      <div className="font-medium text-gray-900">
                        {poly.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 font-mono">
                        ID: {poly._id}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                        Level {poly.resolution}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-gray-600 max-w-[200px]">
                      <div className="truncate">
                        {JSON.stringify(poly.polygon?.slice(0, 2) || [])}
                        {poly.polygon?.length > 2 && "..."}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-medium">
                        {poly.polygon?.length || 0}
                      </span>
                      <span className="text-gray-500 text-xs"> points</span>
                    </td>
                    <td className="p-4 text-gray-600">
                      {poly.createdAt
                        ? new Date(poly.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => openViewModal(poly)}
                          className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors"
                          title="View on Map"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEditModal(poly)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600 transition-colors"
                          title="Edit Polygon"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDeleteModal(poly)}
                          className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                          title="Delete Polygon"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <div className="text-4xl text-gray-300 mb-4">📍</div>
                      <div className="text-lg font-medium mb-2">
                        No polygons found
                      </div>
                      <div className="text-sm">
                        {searchQuery
                          ? `No results matching "${searchQuery}"`
                          : "Create your first polygon to get started"}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Enhanced Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50">
            <div className="text-sm text-gray-600">
              Showing {startIndex + 1}-
              {Math.min(startIndex + itemsPerPage, filteredPolygons.length)} of{" "}
              {filteredPolygons.length} polygons
            </div>
            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 transition-colors"
              >
                ← Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNum = i + Math.max(1, currentPage - 2);
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 border rounded transition-colors ${
                      currentPage === pageNum
                        ? "bg-green-500 text-white border-green-500"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <FormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        isEditing={!!editId}
        polygons={polygons}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        polygonName={deleteTarget?.name}
      />

      <PolygonViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        polygon={viewTarget}
        polygons={polygons}
      />
    </div>
  );
}

export default MapH3Polygon;

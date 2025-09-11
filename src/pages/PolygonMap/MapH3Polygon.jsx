import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet/dist/leaflet.css";
import "leaflet-geosearch/dist/geosearch.css";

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
// Map Handlers
// ======================
function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onClick([lat, lng]);
    },
  });
  return null;
}

function MapFeatures({ polygon }) {
  const map = useMap();
  useEffect(() => {
    if (polygon.length > 0) {
      map.fitBounds(polygon, {
        padding: [50, 50],
        maxZoom: 15,
      });
    }
  }, [polygon, map]);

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
// Reverse Geocoding Helper
// ======================
async function getPlaceName(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await res.json();
    return (
      data?.display_name || `Polygon (${lat.toFixed(2)}, ${lng.toFixed(2)})`
    );
  } catch {
    return `Polygon (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  }
}

// ======================
// Map Polygon Editor
// ======================
function MapPolygonEditor({ form, setForm, polygons }) {
  const [selectedId, setSelectedId] = useState(null);

  let polygon = [];
  try {
    polygon = JSON.parse(form.polygon);
  } catch {
    polygon = [];
  }

  async function handleAddPoint(point) {
    const updated = [...polygon, point];
    let autoName = form.name;

    if (!autoName || autoName.trim() === "") {
      autoName = await getPlaceName(point[0], point[1]);
    }

    setForm({ ...form, polygon: JSON.stringify(updated), name: autoName });
  }

  function handleReset() {
    setForm({ ...form, polygon: "[]" });
  }

  return (
    <div>
      <div className="h-[600px] w-full border rounded overflow-hidden mb-2">
        <MapContainer center={[28.6, 77.2]} zoom={6} className="h-full w-full">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <ClickHandler onClick={handleAddPoint} />
          <MapFeatures polygon={polygon} />

          {polygon.length > 0 &&
            polygon.map((point, idx) => (
              <CircleMarker
                key={idx}
                center={point}
                radius={8}
                pathOptions={{
                  color: "red",
                  fillColor: "yellow",
                  fillOpacity: 1,
                }}
              />
            ))}

          {polygon.length > 0 && (
            <Polygon positions={polygon} pathOptions={{ color: "green" }} />
          )}

          <ExistingPolygons
            polygons={polygons}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
          />
        </MapContainer>
      </div>

      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-600">
          Click on the map to add points or select an existing polygon
        </span>
        <button
          onClick={handleReset}
          className="text-xs px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
        >
          Reset Polygon
        </button>
      </div>
      <textarea
        placeholder="[[28.6,77.2],[28.7,77.1]]"
        value={form.polygon}
        onChange={(e) => setForm({ ...form, polygon: e.target.value })}
        className="w-full border border-gray-300 p-2 rounded font-mono text-sm"
        rows={4}
      />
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
            Name
          </label>
          <input
            type="text"
            placeholder="Enter polygon name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Resolution
          </label>
          <input
            type="number"
            placeholder="Enter resolution"
            value={form.resolution}
            onChange={(e) =>
              setForm({ ...form, resolution: Number(e.target.value) })
            }
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Polygon Coordinates
          </label>
          <MapPolygonEditor form={form} setForm={setForm} polygons={polygons} />
        </div>
        <div className="flex space-x-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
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
      <div className="h-[80vh] w-full">
        <MapContainer center={[28.6, 77.2]} zoom={4} className="h-full w-full">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <FitBounds polygon={polygon} />
          <Polygon
            positions={polygon.polygon}
            pathOptions={{ color: "green", weight: 4 }}
          />
          {showAll &&
            polygons
              .filter((p) => p._id !== polygon._id)
              .map((poly) => (
                <Polygon
                  key={poly._id}
                  positions={poly.polygon}
                  pathOptions={{ color: "blue", weight: 2, opacity: 0.6 }}
                />
              ))}
        </MapContainer>
      </div>
      <div className="flex justify-between mt-4">
        <button
          onClick={() => setShowAll((prev) => !prev)}
          className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
        >
          {showAll ? "Hide Other Polygons" : "Show Other Polygons"}
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Back to Small View
        </button>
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
      // ✅ latest first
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
        if (!Array.isArray(parsedPolygon))
          throw new Error("Polygon must be an array");
      } catch {
        toast.error("Invalid polygon format. Use [[lat,lng],[lat,lng],...]");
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
      toast.error("Failed to save polygon");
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

  // ✅ search + pagination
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
    <div className="p-4 space-y-6">
      {/* Header with search */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-800">
          H3 Polygon Management
        </h1>
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Search polygons..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border rounded text-sm"
          />
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          >
            + Create Polygon
          </button>
        </div>
      </div>

      {/* Polygon List */}
      <div className="bg-white border rounded-lg shadow">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="font-semibold text-green-800">Polygon List</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-green-100 text-green-700">
              <tr>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Resolution</th>
                <th className="text-left p-4">Coordinates</th>
                <th className="text-center p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPolygons.length > 0 ? (
                paginatedPolygons.map((poly) => (
                  <tr key={poly._id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{poly.name}</td>
                    <td className="p-4">{poly.resolution}</td>
                    <td className="p-4 font-mono text-xs max-w-[300px] truncate">
                      {JSON.stringify(poly.polygon)}
                    </td>
                    <td className="p-4 flex gap-2 justify-center">
                      <button
                        onClick={() => openEditModal(poly)}
                        className="px-3 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteModal(poly)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => openViewModal(poly)}
                        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    No polygons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 py-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 border rounded ${
                  currentPage === i + 1
                    ? "bg-green-500 text-white"
                    : "hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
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

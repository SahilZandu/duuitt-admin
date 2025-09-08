import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

// Generic Modal
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto shadow-lg">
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

// Delete Confirmation Modal
function DeleteModal({ isOpen, onClose, onConfirm, polygonName }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Polygon">
      <div className="space-y-4">
        <p className="text-gray-600">
          Are you sure you want to delete the polygon "{polygonName}"? This
          action cannot be undone.
        </p>
        <div className="flex space-x-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}

// Create/Edit Form Modal
function FormModal({ isOpen, onClose, form, setForm, onSubmit, isEditing }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Polygon" : "Create Polygon"}
    >
      <div className="space-y-4">
        {/* Name */}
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

        {/* Resolution */}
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

        {/* Polygon */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Polygon Coordinates
          </label>
          <textarea
            placeholder={`Enter polygon coordinates in JSON format\n[[28.6,77.2],[28.7,77.1],[28.5,77.3]]`}
            value={form.polygon}
            onChange={(e) => setForm({ ...form, polygon: e.target.value })}
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            rows={6}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Format: Array of [latitude, longitude] pairs
          </p>
        </div>

        {/* Buttons */}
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

function MapH3Polygon() {
  const [polygons, setPolygons] = useState([]);
  const [form, setForm] = useState({ name: "", resolution: 9, polygon: "" });
  const [editId, setEditId] = useState(null);

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Fetch polygons
  async function fetchPolygons() {
    try {
      const response = await apiRequest("GET", "h3/polygons");
      const polygonsData = response?.data?.data || response?.data || [];
      setPolygons(Array.isArray(polygonsData) ? polygonsData : []);
    } catch (err) {
      console.error("Error fetching polygons:", err);
      toast.error("Failed to fetch polygons");
      setPolygons([]);
    }
  }

  useEffect(() => {
    fetchPolygons();
  }, []);

  // Reset form
  function resetForm() {
    setForm({ name: "", resolution: 9, polygon: "" });
    setEditId(null);
  }

  // Create or update polygon
  async function handleSubmit() {
    try {
      let parsedPolygon;
      try {
        parsedPolygon = JSON.parse(form.polygon);
        if (!Array.isArray(parsedPolygon)) {
          throw new Error("Polygon must be an array");
        }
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

  // Delete polygon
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
  // Open modals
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

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-800">
          H3 Polygon Management
        </h1>
        <button
          onClick={openCreateModal}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          + Create Polygon
        </button>
      </div>

      {/* Polygon List */}
      <div className="bg-white border rounded-lg shadow">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="font-semibold text-green-800">Polygon List</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-green-100 text-green-700">
              <tr className="bg-gray-50 border-b">
                <th className="text-left p-4 font-medium text-gray-600">
                  Name
                </th>
                <th className="text-left p-4 font-medium text-gray-600">
                  Resolution
                </th>
                <th className="text-left p-4 font-medium text-gray-600">
                  Coordinates
                </th>
                <th className="text-center p-4 font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {polygons.length > 0 ? (
                polygons.map((poly) => (
                  <tr key={poly._id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{poly.name}</td>
                    <td className="p-4 text-gray-600">{poly.resolution}</td>
                    <td className="p-4 text-gray-600 max-w-xs">
                      <div className="truncate font-mono text-sm">
                        {JSON.stringify(poly.polygon)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => openEditModal(poly)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => openDeleteModal(poly)}
                          className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="text-4xl text-gray-300">📍</div>
                      <div>No polygons found</div>
                      <button
                        onClick={openCreateModal}
                        className="text-blue-500 hover:text-blue-600 underline"
                      >
                        Create your first polygon
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      <FormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          resetForm();
        }}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        isEditing={!!editId}
      />

      {/* Delete Modal */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        polygonName={deleteTarget?.name}
      />
    </div>
  );
}

export default MapH3Polygon;

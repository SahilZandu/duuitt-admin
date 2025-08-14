import React, { useState, useEffect } from "react";
import apiRequest from "../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

function RiderDistanceRateKmList() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ max_distance: "", rate_per_km: "" });
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteId, setDeleteId] = useState(null); // For delete confirmation modal
  const itemsPerPage = 5;

  const fetchData = async () => {
    try {
      const res = await apiRequest("GET", "/distance-rate/list");
      setData(res?.data?.data || []);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMessage(""); // Clear error on typing
  };

  const validateForm = () => {
    if (!form.max_distance) return "Max distance is required.";
    if (isNaN(form.max_distance) || Number(form.max_distance) <= 0)
      return "Max distance must be a positive number.";
    if (!form.rate_per_km) return "Rate per KM is required.";
    if (isNaN(form.rate_per_km) || Number(form.rate_per_km) <= 0)
      return "Rate per KM must be a positive number.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      const payload = {
        max_distance: Number(form.max_distance),
        rate_per_km: Number(form.rate_per_km),
      };

      let response;
      if (editingId) {
        response = await apiRequest(
          "POST",
          `/distance-rate/update/${editingId}`,
          payload
        );
      } else {
        response = await apiRequest("POST", "/distance-rate/create", payload);
      }

      const statusCode = response?.data?.statusCode;
      const message = response?.data?.message || "";

      if (statusCode === 200) {
        toast.success(message || "Data saved successfully!");
        setForm({ max_distance: "", rate_per_km: "" });
        setEditingId(null);
        setIsModalOpen(false);
        fetchData();
      } else {
        toast.error(message || "Something went wrong!");
        setErrorMessage(message || "Something went wrong!");
      }
    } catch (err) {
      console.error("Error saving data:", err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.response?.data?.msg ||
        "Failed to save data. Please try again.";
      toast.error(backendMessage);
      setErrorMessage(backendMessage);
    }
  };

  const handleEdit = async (id) => {
    try {
      const res = await apiRequest("GET", `/distance-rate/edit/${id}`);
      const record = res?.data?.data || res?.data;
      setForm({
        max_distance: record.max_distance || "",
        rate_per_km: record.rate_per_km || "",
      });
      setEditingId(id);
      setIsModalOpen(true);
    } catch (err) {
      console.error("Error fetching record:", err);
      setErrorMessage("Failed to fetch record for editing.");
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (id) => {
    setDeleteId(id);
  };

  // Close delete confirmation modal
  const closeDeleteModal = () => {
    setDeleteId(null);
  };

  // Confirm delete handler
  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await apiRequest("DELETE", `/distance-rate/delete/${deleteId}`);
      toast.success("Record deleted successfully!");
      fetchData();
    } catch (err) {
      console.error("Error deleting:", err);
      toast.error("Failed to delete record.");
      setErrorMessage("Failed to delete record.");
    }
    closeDeleteModal();
  };

  const handleCancel = () => {
    setForm({ max_distance: "", rate_per_km: "" });
    setEditingId(null);
    setErrorMessage("");
    fetchData(); // Refresh on cancel
    setIsModalOpen(false);
  };

  // Filtered data based on search term
  const filteredData = data.filter(
    (item) =>
      String(item.max_distance).includes(searchTerm) ||
      String(item.rate_per_km).includes(searchTerm)
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 p-4 rounded">
        <h2 className="text-2xl font-bold text-black">
          🚴 Delivery Distance Rate
        </h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-green-400"
            aria-label="Search"
          />
          <button
            type="button"
            onClick={() => {
              setForm({ max_distance: "", rate_per_km: "" });
              setEditingId(null);
              setErrorMessage("");
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 w-[214px] bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
            aria-label="Add Pricing"
          >
            <span className="text-sm select-none" aria-hidden="true">
              ➕
            </span>
            <span>Add Pricing</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <table className="w-full border border-green-600 text-center">
        <thead className="bg-green-500 text-white">
          <tr>
            <th className="p-2 border border-green-600">S.No.</th>
            <th className="p-2 border border-green-600">Max Distance</th>
            <th className="p-2 border border-green-600">Rate per KM</th>
            <th className="p-2 border border-green-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((item, index) => (
              <tr
                key={item._id}
                className="hover:bg-green-50 transition-colors"
              >
                <td className="p-2 border">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="p-2 border">{item.max_distance}</td>
                <td className="p-2 border">{item.rate_per_km}</td>
                <td className="p-2 border space-x-2">
                  <button
                    onClick={() => handleEdit(item._id)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => openDeleteModal(item._id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    🗑 Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center p-4">
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded bg-green-500 hover:bg-green-600 text-white disabled:opacity-50"
          >
            ⬅ Prev
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 border rounded ${
                currentPage === i + 1
                  ? "bg-green-700 text-white"
                  : "bg-white hover:bg-green-100"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded bg-green-500 hover:bg-green-600 text-white disabled:opacity-50"
          >
            Next ➡
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-40">
          <div className="bg-white p-6 rounded shadow-lg w-96 max-w-full">
            <h3 className="text-lg font-bold mb-4">
              {editingId ? "✏️ Edit Rate" : "➕ Add Rate"}
            </h3>

            {errorMessage && (
              <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-6 max-w-md mx-auto"
            >
              <div>
                <label
                  htmlFor="max_distance"
                  className="block mb-1 font-semibold text-gray-700"
                >
                  Max Distance
                </label>
                <input
                  type="number"
                  id="max_distance"
                  name="max_distance"
                  placeholder="Enter max distance"
                  value={form.max_distance}
                  onChange={handleChange}
                  className="border border-gray-300 rounded p-2 w-full focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>

              <div>
                <label
                  htmlFor="rate_per_km"
                  className="block mb-1 font-semibold text-gray-700"
                >
                  Rate per KM
                </label>
                <input
                  type="number"
                  id="rate_per_km"
                  name="rate_per_km"
                  placeholder="Enter rate per KM"
                  value={form.rate_per_km}
                  onChange={handleChange}
                  className="border border-gray-300 rounded p-2 w-full focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-green-500 hover:bg-green-600 text-white rounded transition"
                >
                  {editingId ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96 max-w-full">
            <h3 className="text-lg font-bold mb-4 text-red-600">
              Confirm Delete
            </h3>
            <p className="mb-6">Are you sure you want to delete this record?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={closeDeleteModal}
                className="px-5 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RiderDistanceRateKmList;

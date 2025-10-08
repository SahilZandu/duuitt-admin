import React, { useEffect, useMemo, useState } from "react";
import apiRequest from "../../../lib/utils/apiInstance"; // API helper
import { toast } from "react-toastify";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

function RiderDistanceRateKmList() {
  const [data, setData] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [userPermissions, setUserPermissions] = useState({});

  const itemsPerPage = 5;

  const emptyForm = {
    distance_rate_type: "ride",
    base_fare: "",
    time_fare_per_min: "",
    wait_time_per_min: "",
    wait_time_max: "",
    cancellation_min: "",
    cancellation_max: "",
    night_start: "",
    night_end: "",
    night_increase_percent: "",
    gst_percentage: "",
    admin_commission_percent: "",
    slabs: [{ min_distance: "", max_distance: "", rate_per_km: "" }],
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch all distance rate cards
  const fetchData = async () => {
    try {
      const res = await apiRequest("GET", "/distance-rate/list");
      setData(res?.data?.data || []);
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("Failed to load rate card settings.");
    }
  };

  useEffect(() => {
    fetchData();
    loadUserPermissions();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      // Set empty permissions object as fallback
      setUserPermissions({});
    }
  };

  // ---------- Helpers ----------
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setErrorMessage("");
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrorMessage("");
  };

  const handleSlabChange = (index, field, value) => {
    const updated = [...form.slabs];
    updated[index][field] = value;
    setForm((prev) => ({ ...prev, slabs: updated }));
    setErrorMessage("");
  };

  const addSlab = () => {
    setForm((prev) => ({
      ...prev,
      slabs: [
        ...prev.slabs,
        { min_distance: "", max_distance: "", rate_per_km: "" },
      ],
    }));
  };

  const removeSlab = (index) => {
    setForm((prev) => ({
      ...prev,
      slabs: prev.slabs.filter((_, i) => i !== index),
    }));
  };

  const parseNum = (v) =>
    v === "" || v === null || typeof v === "undefined" ? "" : Number(v);

  // Form validation
  const validateForm = () => {
    const requiredNums = [
      "base_fare",
      "time_fare_per_min",
      "wait_time_per_min",
      "wait_time_max",
      "cancellation_min",
      "cancellation_max",
      "night_increase_percent",
      "gst_percentage",
    ];

    if (!["ride", "parcel", "food"].includes(form.distance_rate_type))
      return "Distance rate card type must be ride, parcel, or food.";

    for (const k of requiredNums) {
      const val = Number(form[k]);
      if (Number.isNaN(val)) return `Field "${k}" must be a number.`;
      if (val < 0) return `Field "${k}" cannot be negative.`;
    }

    if (!form.night_start || !form.night_end)
      return "Night start and night end are required.";

    if (!form.slabs.length) return "At least one slab is required.";

    for (let i = 0; i < form.slabs.length; i++) {
      const s = form.slabs[i];
      const a = Number(s.min_distance);
      const b = Number(s.max_distance);
      const r = Number(s.rate_per_km);
      if ([a, b, r].some((x) => Number.isNaN(x)))
        return `Slab #${i + 1}: All values must be numbers.`;
      if (a < 0 || b <= 0)
        return `Slab #${i + 1}: Distances must be >= 0, max > 0.`;
      if (a > b)
        return `Slab #${
          i + 1
        }: min_distance cannot be greater than max_distance.`;
      if (r <= 0) return `Slab #${i + 1}: rate_per_km must be > 0.`;
    }

    const sorted = [...form.slabs]
      .map((s, i) => ({ ...s, _i: i }))
      .sort((x, y) => Number(x.min_distance) - Number(y.min_distance));

    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const cur = sorted[i];
      if (Number(cur.min_distance) <= Number(prev.max_distance)) {
        return `Slabs overlap between #${prev._i + 1} and #${cur._i + 1}.`;
      }
    }

    return "";
  };

  const buildPayload = () => ({
    distance_rate_type: form.distance_rate_type,
    base_fare: Number(form.base_fare),
    time_fare_per_min: Number(form.time_fare_per_min),
    wait_time_per_min: Number(form.wait_time_per_min),
    wait_time_max: Number(form.wait_time_max),
    cancellation_min: Number(form.cancellation_min),
    cancellation_max: Number(form.cancellation_max),
    night_start: form.night_start,
    night_end: form.night_end,
    night_increase_percent: Number(form.night_increase_percent),
    gst_percentage: Number(form.gst_percentage),
    admin_commission_percent: Number(form.admin_commission_percent),
    slabs: form.slabs.map((s) => ({
      min_distance: Number(s.min_distance),
      max_distance: Number(s.max_distance),
      rate_per_km: Number(s.rate_per_km),
    })),
  });

  // ---------- CRUD ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    const err = validateForm();
    if (err) return setErrorMessage(err);

    const payload = buildPayload();

    try {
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

      if (response?.data?.statusCode === 200) {
        toast.success(
          response?.data?.message || (editingId ? "Updated!" : "Created!")
        );
        resetForm();
        setIsModalOpen(false);
        fetchData();
      } else {
        toast.error(response?.data?.message || "Something went wrong!");
      }
    } catch (err) {
      console.error("Save error:", err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.response?.data?.msg ||
        "Failed to save data.";
      toast.error(backendMessage);
      setErrorMessage(backendMessage);
    }
  };

  const handleEdit = async (id) => {
    try {
      const res = await apiRequest("GET", `/distance-rate/edit/${id}`);
      const r = res?.data?.data || res?.data;

      setForm({
        distance_rate_type: r?.distance_rate_type || "ride",
        base_fare: parseNum(r?.base_fare),
        time_fare_per_min: parseNum(r?.time_fare_per_min),
        wait_time_per_min: parseNum(r?.wait_time_per_min),
        wait_time_max: parseNum(r?.wait_time_max),
        cancellation_min: parseNum(r?.cancellation_min),
        cancellation_max: parseNum(r?.cancellation_max),
        night_start: r?.night_start || "",
        night_end: r?.night_end || "",
        night_increase_percent: parseNum(r?.night_increase_percent),
        gst_percentage: parseNum(r?.gst_percentage),
        admin_commission_percent: parseNum(r?.admin_commission_percent),
        slabs: r?.slabs?.length
          ? r.slabs.map((s) => ({
              min_distance: parseNum(s.min_distance),
              max_distance: parseNum(s.max_distance),
              rate_per_km: parseNum(s.rate_per_km),
            }))
          : [{ min_distance: "", max_distance: "", rate_per_km: "" }],
      });

      setEditingId(id);
      setIsModalOpen(true);
      setErrorMessage("");
    } catch (err) {
      console.error("Fetch record error:", err);
      toast.error("Failed to fetch record.");
    }
  };

  const openDeleteModal = (id) => setDeleteId(id);
  const closeDeleteModal = () => setDeleteId(null);

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await apiRequest(
        "DELETE",
        `/distance-rate/delete/${deleteId}`
      );
      if (res?.data?.statusCode === 200) {
        toast.success(res?.data?.message || "Deleted successfully!");
        fetchData();
      } else {
        toast.error(res?.data?.message || "Failed to delete.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Failed to delete record.");
    }
    closeDeleteModal();
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    resetForm();
    setIsModalOpen(false);
  };

  // ---------- Search + Pagination ----------
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const s = searchTerm.toLowerCase();
    return data.filter((item) => {
      const fields = [
        item.distance_rate_type,
        item.base_fare,
        item.time_fare_per_min,
        item.wait_time_per_min,
        item.wait_time_max,
        item.cancellation_min,
        item.cancellation_max,
        item.night_start,
        item.night_end,
        item.night_increase_percent,
      ]
        .concat(
          (item.slabs || []).flatMap((sl) => [
            sl.min_distance,
            sl.max_distance,
            sl.rate_per_km,
          ])
        )
        .map((x) => String(x ?? "").toLowerCase());
      return fields.some((f) => f.includes(s));
    });
  }, [data, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ---------- UI ----------
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 p-4 rounded">
        <h2 className="text-2xl font-bold text-black">
          🚴 Distance Rates Card
        </h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search anything..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border rounded px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-green-400"
            aria-label="Search"
          />
          {/* <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 w-[214px] bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <span className="text-sm select-none" aria-hidden="true">
              ➕
            </span>
            <span>Add Distance Rate</span>
          </button> */}
        </div>
      </div>

      {/* Table */}
      <table className="w-full border border-green-600 text-left">
        <thead className="bg-green-500 text-white">
          <tr>
            <th className="p-2 border border-green-600 text-center">#</th>
            <th className="p-2 border border-green-600">Type</th>
            <th className="p-2 border border-green-600">Charges</th>
            <th className="p-2 border border-green-600">Night</th>
            <th className="p-2 border border-green-600">Distance Fare </th>
            <th className="p-2 border border-green-600 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((item, index) => (
              <tr
                key={item._id}
                className="hover:bg-green-50 transition-colors"
              >
                <td className="p-2 border text-center">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="p-2 border capitalize">
                  {item.distance_rate_type}
                </td>
                <td className="p-2 border">
                  <div>Base: ₹{item.base_fare}</div>
                  <div>Gst: {item.gst_percentage}%</div>
                  <div>Admin Commission: {item.admin_commission_percent}%</div>
                  <div>Time Fare: ₹{item.time_fare_per_min} per min</div>
                  <div>
                    Wait/min: ₹{item.wait_time_per_min} (max{" "}
                    {item.wait_time_max} min)
                  </div>
                  <div>
                    Cancellation Fare: ₹{item.cancellation_min} - ₹
                    {item.cancellation_max}
                  </div>
                </td>
                <td className="p-2 border">
                  <div>
                    Night: {item.night_start} → {item.night_end}
                  </div>
                  <div>Night +{item.night_increase_percent}%</div>
                </td>
                <td className="p-2 border">
                  {(item.slabs || []).map((s, i) => (
                    <div key={i} className="text-sm">
                      {s.min_distance}-{s.max_distance} km → ₹{s.rate_per_km}/km
                    </div>
                  ))}
                </td>
                <td className="p-2 border text-center space-x-2">
                  {hasPermission(
                    userPermissions,
                    "Distance Rates Card",
                    "distance_update"
                  ) && (
                    <button
                      onClick={() => handleEdit(item._id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                    >
                      ✏️ Edit
                    </button>
                  )}
                  {/* <button
                    onClick={() => openDeleteModal(item._id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    🗑 Delete
                  </button> */}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center p-4">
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
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded bg-green-500 hover:bg-green-600 text-white disabled:opacity-50"
          >
            ⬅ Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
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
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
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
          <div className="bg-white p-6 rounded shadow-lg w-[840px] max-w-[95vw]">
            <h3 className="text-lg font-bold mb-4">
              {editingId ? "✏️ Edit Distance Rate" : "➕ Add Distance Rate"}
            </h3>

            {errorMessage && (
              <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-6 max-h-[80vh] overflow-y-auto"
            >
              {/* Type */}
              <div className="flex gap-3 items-center">
                <label className="w-40 font-semibold">
                  Distance Rate Type:
                </label>
                <select
                  name="distance_rate_type"
                  value={form.distance_rate_type}
                  onChange={handleFieldChange}
                  className="border rounded px-3 py-2 flex-1"
                >
                  <option value="ride">Ride</option>
                  <option value="parcel">Parcel</option>
                  <option value="food">Food</option>
                </select>
              </div>
              {/* Base Fare */}
              <div className="flex gap-3 items-center">
                <label className="w-40 font-semibold">Base Fare (₹):</label>
                <input
                  type="number"
                  name="base_fare"
                  value={form.base_fare}
                  onChange={handleFieldChange}
                  className="border rounded px-3 py-2 flex-1"
                  min="0"
                />
              </div>

              {/* Conditionally render fields for non-food types */}
              {form.distance_rate_type !== "food" && (
                <>
                  {/* Time Fare & Wait */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Time Fare / min (₹):
                      </label>
                      <input
                        type="number"
                        name="time_fare_per_min"
                        value={form.time_fare_per_min}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Wait Time / min (₹):
                      </label>
                      <input
                        type="number"
                        name="wait_time_per_min"
                        value={form.wait_time_per_min}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Max Wait Time (min):
                      </label>
                      <input
                        type="number"
                        name="wait_time_max"
                        value={form.wait_time_max}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Cancellation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Cancellation Min (₹):
                      </label>
                      <input
                        type="number"
                        name="cancellation_min"
                        value={form.cancellation_min}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Cancellation Max (₹):
                      </label>
                      <input
                        type="number"
                        name="cancellation_max"
                        value={form.cancellation_max}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Night Charges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">Night Start:</label>
                      <input
                        type="time"
                        name="night_start"
                        value={form.night_start}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                      />
                    </div>
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">Night End:</label>
                      <input
                        type="time"
                        name="night_end"
                        value={form.night_end}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                      />
                    </div>
                    <div className="flex gap-3 items-center">
                      <label className="w-40 font-semibold">
                        Night Increase (%):
                      </label>
                      <input
                        type="number"
                        name="night_increase_percent"
                        value={form.night_increase_percent}
                        onChange={handleFieldChange}
                        className="border rounded px-3 py-2 flex-1"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Admin Commission Percent */}
                  <div className="flex gap-3 items-center">
                    <label className="w-40 font-semibold">
                      Admin Commission (%):
                    </label>
                    <input
                      type="number"
                      name="admin_commission_percent"
                      value={form.admin_commission_percent}
                      onChange={handleFieldChange}
                      className="border rounded px-3 py-2 flex-1"
                      min="0"
                    />
                  </div>
                </>
              )}
              {/* GST */}
              <div className="flex gap-3 items-center">
                <label className="w-40 font-semibold">
                  GST Percentage (%):
                </label>
                <input
                  type="number"
                  name="gst_percentage"
                  value={form.gst_percentage}
                  onChange={handleFieldChange}
                  className="border rounded px-3 py-2 flex-1"
                  min="0"
                />
              </div>

              {/* Distance Slabs (always visible) */}
              <div className="space-y-2">
                <label className="font-semibold">Distance Slabs(km):</label>
                {form.slabs.map((slab, index) => (
                  <div key={index} className="flex gap-3 items-center">
                    <input
                      type="number"
                      placeholder="Min km"
                      step="0.01"
                      value={slab.min_distance}
                      onChange={(e) =>
                        handleSlabChange(index, "min_distance", e.target.value)
                      }
                      className="border rounded px-3 py-2 w-24"
                      min="0"
                    />
                    <input
                      type="number"
                      placeholder="Max km"
                      step="0.01"
                      value={slab.max_distance}
                      onChange={(e) =>
                        handleSlabChange(index, "max_distance", e.target.value)
                      }
                      className="border rounded px-3 py-2 w-24"
                      min="0"
                    />
                    <input
                      type="number"
                      placeholder="Rate / km"
                      step="0.01"
                      value={slab.rate_per_km}
                      onChange={(e) =>
                        handleSlabChange(index, "rate_per_km", e.target.value)
                      }
                      className="border rounded px-3 py-2 w-32"
                      min="0"
                    />
                    <button
                      type="button"
                      onClick={() => removeSlab(index)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                    >
                      ❌
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addSlab}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded mt-2"
                >
                  ➕ Add Slab
                </button>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 mt-4">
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
                  {editingId ? "Update" : "Create"}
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

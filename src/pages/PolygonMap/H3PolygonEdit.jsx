import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import apiRequest from "../../lib/utils/apiInstance";
import MapPolygonEditor from "./components/MapPolygonEditor";
import NameSuggestions from "./components/NameSuggestions";

export default function H3PolygonEdit() {
  const { id } = useParams();
  const [form, setForm] = useState({ name: "", resolution: 9, polygon: "[]" });
  const [polygons] = useState([]);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest("GET", `h3/polygon/${id}`);
        const poly = res?.data?.data || res?.data;
        if (poly) {
          setForm({ name: poly.name, resolution: poly.resolution, polygon: JSON.stringify(poly.polygon) });
        }
      } catch (e) {
        console.error(e);
        toast.error("Failed to load polygon");
      }
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleSubmit() {
    try {
      let parsedPolygon;
      try {
        parsedPolygon = JSON.parse(form.polygon);
        if (!Array.isArray(parsedPolygon) || parsedPolygon.length < 3)
          throw new Error("Polygon must have at least 3 points");
      } catch {
        toast.error("Invalid polygon format. Need at least 3 points: [[lat,lng],[lat,lng],[lat,lng]]");
        return;
      }
      const payload = { name: form.name, resolution: Number(form.resolution), polygon: parsedPolygon };
      await apiRequest("PUT", `h3/polygon/${id}`, payload);
      toast.success("Polygon updated successfully!");
      navigate("/h3-polygon");
    } catch (err) {
      console.error("Error saving polygon:", err);
      toast.error("Failed to save polygon.");
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-screen">
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-green-800">Edit Polygon</h1>
          <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded hover:bg-gray-50">Back</button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Polygon Name</label>
          <input type="text" placeholder="e.g., Uttar Pradesh, Lucknow District, etc." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
          <p className="text-xs text-gray-500 mt-1">Name will be auto-filled when clicking on boundaries</p>
          <NameSuggestions value={form.name} onSelect={(label) => setForm({ ...form, name: label })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">H3 Resolution Level</label>
          <select value={form.resolution} onChange={(e) => setForm({ ...form, resolution: Number(e.target.value) })} className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required>
            <option value={6}>Resolution 6 (~36 km² avg area)</option>
            <option value={7}>Resolution 7 (~5.2 km² avg area)</option>
            <option value={8}>Resolution 8 (~0.74 km² avg area)</option>
            <option value={9}>Resolution 9 (~0.10 km² avg area)</option>
            <option value={10}>Resolution 10 (~0.015 km² avg area)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Polygon Area Selection</label>
          <MapPolygonEditor form={form} setForm={setForm} polygons={polygons} />
        </div>
        <div className="flex space-x-3 justify-end border-t pt-4">
          <button onClick={() => navigate(-1)} className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={!form.name || !form.polygon || form.polygon === "[]"} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Update Polygon</button>
        </div>
      </div>
    </div>
  );
}



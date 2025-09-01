import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const RiderParcelFoodFee = () => {
  const [activeTab, setActiveTab] = useState("rider_parcel");
  const [contactId, setContactId] = useState(null);
  const [formData, setFormData] = useState({
    rider_parcel_fee: "",
    rider_parcel_gst: "",
    food_fee: "",
    food_gst: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch contact info on load
  useEffect(() => {
    const fetchContact = async () => {
      try {
        const response = await apiRequest("GET", "/contact");
        const data = response.data?.data;

        if (data) {
          setContactId(data._id);

          const riderParcel = data.platform_fees?.find(
            (f) => f.type === "rider_parcel"
          );
          const food = data.platform_fees?.find((f) => f.type === "food");

          setFormData({
            rider_parcel_fee: riderParcel?.fee || "",
            rider_parcel_gst: riderParcel?.gst || "",
            food_fee: food?.fee || "",
            food_gst: food?.gst || "",
          });
        }
      } catch (err) {
        toast.error("Failed to fetch contact info ❌");
        console.error("Error fetching contact info:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, []);

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save data with validation
  const handleSave = async () => {
    try {
      // Validation
      if (activeTab === "rider_parcel") {
        if (!formData.rider_parcel_fee) {
          toast.error("Rider & Parcel Fee is required");
          return;
        }
        if (!formData.rider_parcel_gst) {
          toast.error("Rider & Parcel GST is required");
          return;
        }
      } else {
        if (!formData.food_fee) {
          toast.error("Food Fee is required");
          return;
        }
        if (!formData.food_gst) {
          toast.error("Food GST is required");
          return;
        }
      }

      setSaving(true);

      let feeObj = {};
      if (activeTab === "rider_parcel") {
        feeObj = {
          type: "rider_parcel",
          fee: Number(formData.rider_parcel_fee),
          gst: Number(formData.rider_parcel_gst),
        };
      } else {
        feeObj = {
          type: "food",
          fee: Number(formData.food_fee),
          gst: Number(formData.food_gst), // always 0 for food
        };
      }

      const payload = {
        contact_id: contactId,
        platform_fees: [feeObj],
      };

      await apiRequest("POST", "/contact/setup-platform-free-gst", payload);

      toast.success("Updated successfully ✅");
    } catch (err) {
      console.error("Error updating:", err.response?.data || err);
      toast.error("Failed to update ❌");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );

  return (
    <div className="w-full h-screen bg-gray-100">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-green-600 text-white p-6 shadow-md">
          <h2 className="text-2xl font-semibold">Platform Fee Settings</h2>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 border-b p-4 bg-white">
          <button
            className={`pb-2 px-4 rounded-t-lg font-medium ${
              activeTab === "rider_parcel"
                ? "bg-green-600 text-white"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("rider_parcel")}
          >
            Rider & Parcel Fee
          </button>
          <button
            className={`pb-2 px-4 rounded-t-lg font-medium ${
              activeTab === "food" ? "bg-green-600 text-white" : "text-gray-600"
            }`}
            onClick={() => setActiveTab("food")}
          >
            Food Fee
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-white">
          {/* Rider & Parcel Fee */}
          {activeTab === "rider_parcel" && (
            <div className="max-w-md mx-auto">
              <label className="block mb-2">Rider & Parcel Fee</label>
              <input
                type="number"
                name="rider_parcel_fee"
                value={formData.rider_parcel_fee}
                onChange={handleChange}
                className="border p-2 rounded w-full mb-4"
              />

              <label className="block mb-2">GST %</label>
              <input
                type="number"
                name="rider_parcel_gst"
                value={formData.rider_parcel_gst}
                onChange={handleChange}
                className="border p-2 rounded w-full mb-4"
              />
            </div>
          )}

          {/* Food Fee */}
          {activeTab === "food" && (
            <div className="max-w-md mx-auto">
              <label className="block mb-2">Food Fee</label>
              <input
                type="number"
                name="food_fee"
                value={formData.food_fee}
                onChange={handleChange}
                className="border p-2 rounded w-full mb-4"
              />
              <label className="block mb-2">GST %</label>
              <input
                type="number"
                name="food_gst"
                value={formData.food_gst}
                onChange={handleChange}
                className="border p-2 rounded w-full mb-4"
              />
            </div>
          )}

          {/* Save Button */}
          <div className="mt-4 max-w-md mx-auto">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`${
                saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
              } text-white px-6 py-2 rounded w-full`}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiderParcelFoodFee;

import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit } from "react-icons/fa";
import { BeatLoader } from "react-spinners";
import { fetchUserPermissions, hasPermission } from "../../utils/permission";

const RiderParcelFoodFee = () => {
  const [activeTab, setActiveTab] = useState("rider_parcel");
  const [contactId, setContactId] = useState(null);
  const [userPermissions, setUserPermissions] = useState({});

  // Platform Fee states
  const [formData, setFormData] = useState({
    rider_parcel_fee: "",
    rider_parcel_gst: "",
    food_fee: "",
    food_gst: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Small Food Order Fee states
  const [smallOrderedAmtData, setSmallOrderedAmtData] = useState({
    small_order_fee: "",
    small_order_min_amount: "",
  });
  const [smallOrderErros, setSmallOrderErros] = useState({});
  const [smallOrderLoading, setSmallOrderLoading] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchAdminSettings();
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

  const fetchAdminSettings = async () => {
    try {
      const response = await apiRequest("GET", "/contact");
      const data = response.data?.data;

      if (data) {
        setContactId(data._id);

        // Platform fees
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

        // Small order fee
        setSmallOrderedAmtData({
          small_order_fee: data.small_order_fee || "",
          small_order_min_amount: data.small_order_min_amount || "",
        });
      }
    } catch (err) {
      toast.error("Failed to fetch contact info ❌");
      console.error("Error fetching contact info:", err);
    } finally {
      setLoading(false);
    }
  };

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Save platform fees
  const handleSave = async () => {
    try {
      let feeObj = {};
      if (activeTab === "rider_parcel") {
        if (!formData.rider_parcel_fee || !formData.rider_parcel_gst) {
          toast.error("Rider & Parcel Fee and GST are required");
          return;
        }
        feeObj = {
          type: "rider_parcel",
          fee: Number(formData.rider_parcel_fee),
          gst: Number(formData.rider_parcel_gst),
        };
      } else if (activeTab === "food") {
        if (!formData.food_fee || !formData.food_gst) {
          toast.error("Food Fee and GST are required");
          return;
        }
        feeObj = {
          type: "food",
          fee: Number(formData.food_fee),
          gst: Number(formData.food_gst),
        };
      }

      setSaving(true);

      const payload = {
        contact_id: contactId,
        platform_fees: [feeObj],
      };

      await apiRequest("POST", "/contact/setup-platform-free-gst", payload);

      toast.success("Updated successfully ✅");
      setIsEditing(false);
      fetchAdminSettings();
    } catch (err) {
      console.error("Error updating:", err.response?.data || err);
      toast.error("Failed to update ❌");
    } finally {
      setSaving(false);
    }
  };

  // Small Food Order Handlers
  const handleGstInputChange = (e) => {
    const { name, value } = e.target;
    setSmallOrderedAmtData((prev) => ({ ...prev, [name]: value }));

    if (smallOrderErros[name]) {
      setSmallOrderErros((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateSmallFoodOrderForm = () => {
    const errors = {};
    if (!smallOrderedAmtData.small_order_fee) {
      errors.small_order_fee = "Small food order fee is required";
    }
    if (!smallOrderedAmtData.small_order_min_amount) {
      errors.small_order_min_amount = "Small food order min amount is required";
    }
    setSmallOrderErros(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGstSubmit = async (e) => {
    e.preventDefault();

    if (!validateSmallFoodOrderForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    try {
      setSmallOrderLoading(true);

      await apiRequest("POST", "/contact/setup-small-food-order-fee", {
        contact_id: contactId,
        small_order_fee: Number(smallOrderedAmtData.small_order_fee),
        small_order_min_amount: Number(
          smallOrderedAmtData.small_order_min_amount
        ),
      });

      toast.success("Small food order fee updated successfully");
      fetchAdminSettings();
    } catch (error) {
      console.error("Error updating Small food order fee:", error);
      toast.error(
        error.response?.data?.message || "Failed to update Small food order fee"
      );
    } finally {
      setSmallOrderLoading(false);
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
        <div className="bg-green-600 text-white p-6 shadow-md flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Platform Fee Settings</h2>

          {hasPermission(
            userPermissions,
            "Fees & Orders Settings",
            "fee_order_update"
          ) &&
            !isEditing &&
            activeTab !== "small_order" && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center bg-white text-green-600 px-4 py-2 rounded shadow hover:bg-gray-100"
              >
                <FaEdit className="mr-2" /> Edit
              </button>
            )}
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
          <button
            className={`pb-2 px-4 rounded-t-lg font-medium ${
              activeTab === "small_order"
                ? "bg-green-600 text-white"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("small_order")}
          >
            Small Order Fee
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6 bg-gray-50">
          {/* Rider & Parcel Fee */}
          {activeTab === "rider_parcel" && (
            <div className="bg-white p-6 rounded-lg shadow-sm border max-w-md mx-auto">
              <label className="block mb-2">Rider & Parcel Fee</label>
              <input
                type="number"
                name="rider_parcel_fee"
                value={formData.rider_parcel_fee}
                onChange={handleChange}
                disabled={!isEditing}
                className="border p-2 rounded w-full mb-4 disabled:bg-gray-100"
              />
              <label className="block mb-2">GST %</label>
              <input
                type="number"
                name="rider_parcel_gst"
                value={formData.rider_parcel_gst}
                onChange={handleChange}
                disabled={!isEditing}
                className="border p-2 rounded w-full mb-4 disabled:bg-gray-100"
              />
              {isEditing && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`${
                    saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                  } text-white px-6 py-2 rounded w-full`}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              )}
            </div>
          )}

          {/* Food Fee */}
          {activeTab === "food" && (
            <div className="bg-white p-6 rounded-lg shadow-sm border max-w-md mx-auto">
              <label className="block mb-2">Food Fee</label>
              <input
                type="number"
                name="food_fee"
                value={formData.food_fee}
                onChange={handleChange}
                disabled={!isEditing}
                className="border p-2 rounded w-full mb-4 disabled:bg-gray-100"
              />
              <label className="block mb-2">GST %</label>
              <input
                type="number"
                name="food_gst"
                value={formData.food_gst}
                onChange={handleChange}
                disabled={!isEditing}
                className="border p-2 rounded w-full mb-4 disabled:bg-gray-100"
              />
              {isEditing && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`${
                    saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                  } text-white px-6 py-2 rounded w-full`}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              )}
            </div>
          )}

          {/* Small Order Fee */}
          {activeTab === "small_order" && (
            <div className="bg-white p-6 rounded-lg shadow-sm border max-w-2xl mx-auto">
              <h3 className="text-xl font-semibold mb-4">
                Small Food Order Fee Setup
              </h3>
              <form onSubmit={handleGstSubmit}>
                <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left px-4 py-2 border">Field</th>
                      <th className="text-left px-4 py-2 border">Value</th>
                      {/* <th className="text-left px-4 py-2 border">Error</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2 border font-medium">
                        Minimum Order Amount *
                      </td>
                      <td className="px-4 py-2 border">
                        <input
                          type="number"
                          name="small_order_min_amount"
                          value={smallOrderedAmtData.small_order_min_amount}
                          onChange={handleGstInputChange}
                          className={`w-full px-3 py-2 border rounded-md shadow-sm ${
                            smallOrderErros.small_order_min_amount
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />
                      </td>
                      {/* <td className="px-4 py-2 border text-red-600 text-sm">
                        {smallOrderErros.small_order_min_amount}
                      </td> */}
                    </tr>
                    <tr>
                      <td className="px-4 py-2 border font-medium">
                        Small Order Fee *
                      </td>
                      <td className="px-4 py-2 border">
                        <input
                          type="number"
                          name="small_order_fee"
                          value={smallOrderedAmtData.small_order_fee}
                          onChange={handleGstInputChange}
                          className={`w-full px-3 py-2 border rounded-md shadow-sm ${
                            smallOrderErros.small_order_fee
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />
                      </td>
                      <td className="px-4 py-2 border text-red-600 text-sm">
                        {smallOrderErros.small_order_fee}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex gap-4 pt-4">
                  {hasPermission(
                    userPermissions,
                    "Fees & Orders Settings",
                    "fee_order_update"
                  ) && (
                    <button
                      type="submit"
                      disabled={smallOrderLoading}
                      className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md disabled:opacity-50"
                    >
                      {smallOrderLoading ? "Saving..." : "Save Small Order Fee"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={fetchAdminSettings}
                    className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RiderParcelFoodFee;

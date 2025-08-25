import { useEffect, useState } from "react";
import Icon from "@mdi/react";
import { mdiClose, mdiTag, mdiPercent, mdiStore } from "@mdi/js";
import apiRequest from "../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const AddEditOffer = ({
  isOpen,
  onClose,
  restaurant_id,
  vendor_id,
  coupon,
}) => {
  const [dishCategories, setDishCategories] = useState([]);
  const [vendorsData, setVendorsData] = useState([]);
  const [errors, setErrors] = useState({});
  const [vendorSearch, setVendorSearch] = useState("");

  const [offerData, setOfferData] = useState({
    title: "",
    description: "",
    referral_code: "",
    discount_type: "",
    discount_price: "",
    type: "admin",
    is_vendor_specific: false,
    status: false,
    restaurant_id: restaurant_id || "",
    vendor_list: vendor_id
      ? Array.isArray(vendor_id)
        ? vendor_id.map((id) => ({ vendor_id: id, status: "pending" }))
        : [{ vendor_id, status: "pending" }]
      : [],
    max_usage_limit: "",
    usage_conditions: {
      new_users_only: false,
      min_order_value: 0,
      first_order_of_day: false,
      specific_category: "",
      one_time_per_user: false,
      delivery_only: false,
      pickup_only: false,
      valid_from: "",
      valid_until: "",
      specific_user_ids: [],
    },
  });

  // Pre-fill for edit
  useEffect(() => {
    if (coupon) {
      setOfferData({
        offer_id: coupon._id,
        title: coupon.title || "",
        description: coupon.description || "",
        referral_code: coupon.referral_code || "",
        discount_type: coupon.discount_type || "",
        discount_price: coupon.discount_price || "",
        type:
          coupon.type || (coupon.is_vendor_specific ? "restaurant" : "admin"),
        is_vendor_specific: coupon.is_vendor_specific ?? false,
        status: coupon.status ?? false,
        restaurant_id: coupon.restaurant_id || restaurant_id || "",
        // vendor_list: Array.isArray(coupon.vendor_list)
        //   ? coupon.vendor_list
        //   : [],
        vendor_list: Array.isArray(coupon.vendor_list)
          ? coupon.vendor_list.map((v) => ({
              vendor_id: v.vendor_id,
              status: v.status || "pending",
            }))
          : [],
        max_usage_limit: coupon.max_usage_limit || "",
        usage_conditions: {
          new_users_only: coupon.usage_conditions?.new_users_only ?? false,
          min_order_value: coupon.usage_conditions?.min_order_value || 0,
          first_order_of_day:
            coupon.usage_conditions?.first_order_of_day ?? false,
          specific_category: coupon.usage_conditions?.specific_category || "",
          one_time_per_user:
            coupon.usage_conditions?.one_time_per_user ?? false,
          delivery_only: coupon.usage_conditions?.delivery_only ?? false,
          pickup_only: coupon.usage_conditions?.pickup_only ?? false,
          valid_from: coupon.usage_conditions?.valid_from || "",
          valid_until: coupon.usage_conditions?.valid_until || "",
          specific_user_ids: coupon.usage_conditions?.specific_user_ids || [],
        },
      });
    }
  }, [coupon, restaurant_id, vendor_id]);

  // Keep type in sync with vendor specificity
  useEffect(() => {
    setOfferData((prev) => ({
      ...prev,
      type: prev.is_vendor_specific ? "restaurant" : "admin",
    }));
  }, [offerData.is_vendor_specific]);

  // Fetch categories and vendors
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesResponse, vendorsResponse] = await Promise.all([
          apiRequest("GET", "/dish-category/all"),
          apiRequest("GET", "/vendor/all"),
        ]);

        setDishCategories(categoriesResponse.data?.data || []);
        setVendorsData(vendorsResponse.data?.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!offerData.title.trim()) newErrors.title = "Coupon title is required";
    if (!offerData.description.trim())
      newErrors.description = "Coupon description is required";

    if (!offerData.referral_code.trim()) {
      newErrors.referral_code = "Referral code is required";
    } else if (
      offerData.referral_code.length < 6 ||
      offerData.referral_code.length > 12
    ) {
      newErrors.referral_code = "Referral code must be 6 to 12 characters long";
    } else if (!/[A-Za-z]/.test(offerData.referral_code)) {
      newErrors.referral_code =
        "Referral code must contain at least one letter";
    } else if (!/\d/.test(offerData.referral_code)) {
      newErrors.referral_code = "Referral code must contain at least one digit";
    } else if (/\s/.test(offerData.referral_code)) {
      newErrors.referral_code = "Referral code should not contain spaces";
    }

    if (!offerData.discount_type) {
      newErrors.discount_type = "Discount type is required";
    } else if (
      offerData.discount_type === "price" &&
      (!offerData.discount_price || parseFloat(offerData.discount_price) <= 0)
    ) {
      newErrors.discount_price = "Discount amount must be greater than 0";
    } else if (
      offerData.discount_type === "percentage" &&
      (!offerData.discount_price ||
        parseFloat(offerData.discount_price) <= 0 ||
        parseFloat(offerData.discount_price) > 100)
    ) {
      newErrors.discount_price = "Discount % must be between 1 and 100";
    }

    if (
      offerData.is_vendor_specific &&
      (!offerData.vendor_list || offerData.vendor_list.length === 0)
    ) {
      newErrors.vendor_list = "At least one vendor must be selected";
    }

    const { min_order_value, valid_from, valid_until } =
      offerData.usage_conditions;
    if (
      min_order_value !== "" &&
      (isNaN(min_order_value) || parseFloat(min_order_value) < 0)
    ) {
      newErrors.min_order_value =
        "Minimum order value must be a positive number";
    }

    if (
      valid_from &&
      valid_until &&
      new Date(valid_until) < new Date(valid_from)
    ) {
      newErrors.valid_until = "Valid Until date must be after Valid From";
    }

    if (offerData.max_usage_limit !== "" && isNaN(offerData.max_usage_limit)) {
      newErrors.max_usage_limit = "Max usage limit must be a number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setOfferData((prev) => ({
      ...prev,
      [name]:
        type === "number" ? (value === "" ? "" : parseFloat(value)) : value,
    }));
  };

  const toggleCondition = (key) => {
    setOfferData((prev) => ({
      ...prev,
      usage_conditions: {
        ...prev.usage_conditions,
        [key]: !prev.usage_conditions[key],
      },
    }));
  };

  const updateUsageField = (key, value) => {
    setOfferData((prev) => ({
      ...prev,
      usage_conditions: {
        ...prev.usage_conditions,
        [key]: value,
      },
    }));
  };

  const handleVendorSelect = (e) => {
    const selectedValues = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    if (selectedValues.includes("all")) {
      const allVendors = vendorsData.map((v) => ({
        vendor_id: v._id,
        status: "pending",
      }));
      const allSelected = offerData.vendor_list.length === allVendors.length;
      setOfferData((prev) => ({
        ...prev,
        vendor_list: allSelected ? [] : allVendors,
      }));
      return;
    }

    setOfferData((prev) => ({
      ...prev,
      vendor_list: selectedValues.map((id) => {
        const existing = prev.vendor_list.find((v) => v.vendor_id === id);
        return existing || { vendor_id: id, status: "pending" };
      }),
    }));
  };

  const handleStatusChange = (index, newStatus) => {
    setOfferData((prev) => {
      const updatedList = [...prev.vendor_list];
      updatedList[index] = {
        ...updatedList[index],
        status: newStatus,
      };
      return { ...prev, vendor_list: updatedList };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const endpoint = offerData.offer_id ? "/offers/update" : "/offers";
      const response = await apiRequest("POST", endpoint, offerData);

      if (
        response?.data?.status === "success" ||
        response?.data?.statusCode === 200
      ) {
        toast.success(response.data.message ?? "Offer saved successfully!");
        onClose();
      } else {
        toast.error(response?.data?.message ?? "Failed to save offer.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Something went wrong, please try again later.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <Icon path={mdiClose} size={1} />
        </button>

        <h2 className="text-xl font-semibold mb-4">
          {coupon ? "Edit Coupon" : "Add Coupon"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
              <Icon path={mdiTag} size={0.8} className="text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Basic Information
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Coupon Name
                </label>
                <input
                  name="title"
                  value={offerData.title}
                  onChange={handleChange}
                  placeholder="Enter coupon name"
                  className="w-full px-4 py-3 border rounded-lg"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm">{errors.title}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Description
                </label>
                <input
                  name="description"
                  value={offerData.description}
                  onChange={handleChange}
                  placeholder="Brief description"
                  className="w-full px-4 py-3 border rounded-lg"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm">{errors.description}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Referral Code
                </label>
                <input
                  name="referral_code"
                  value={offerData.referral_code}
                  onChange={handleChange}
                  placeholder="SAVE20"
                  className="w-full px-4 py-3 border rounded-lg font-mono"
                />
                {errors.referral_code && (
                  <p className="text-red-500 text-sm">{errors.referral_code}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Coupon Type
                </label>
                <input
                  name="type"
                  value={offerData.type}
                  readOnly
                  className="w-full px-4 py-3 border rounded-lg bg-gray-100 cursor-not-allowed"
                  placeholder="Auto-assigned based on vendor specific setting"
                />
                <p className="text-xs text-gray-500">
                  {offerData.is_vendor_specific
                    ? "Restaurant-specific coupon"
                    : "Admin-level coupon"}
                </p>
                {errors.type && (
                  <p className="text-red-500 text-sm">{errors.type}</p>
                )}
              </div>
            </div>
          </section>

          {/* Discount Settings */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
              <Icon path={mdiPercent} size={0.8} className="text-green-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Discount Settings
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Discount Type
                </label>
                <select
                  name="discount_type"
                  value={offerData.discount_type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border rounded-lg bg-white"
                >
                  <option value="">Select</option>
                  <option value="percentage">Percentage (%)</option>
                  <option value="price">Fixed Amount (₹)</option>
                </select>
                {errors.discount_type && (
                  <p className="text-red-500 text-sm">{errors.discount_type}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold">
                  Discount Value
                </label>
                <input
                  type="number"
                  name="discount_price"
                  value={offerData.discount_price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  className="w-full px-4 py-3 border rounded-lg"
                />
                {errors.discount_price && (
                  <p className="text-red-500 text-sm">
                    {errors.discount_price}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Vendor Settings */}

          <section className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
              <Icon path={mdiStore} size={0.8} className="text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Vendor & Status
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Vendor Specific Toggle + Vendor Selector */}
              <div className="space-y-4">
                <div className="flex justify-between bg-gray-50 p-3 rounded">
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      Vendor Specific
                    </h4>
                    <p className="text-sm text-gray-600">
                      Limit to specific vendor
                    </p>
                  </div>
                  <div
                    className={`w-16 h-8 flex items-center p-1 rounded-full cursor-pointer ${
                      offerData.is_vendor_specific
                        ? "bg-blue-500"
                        : "bg-gray-300"
                    }`}
                    onClick={() =>
                      setOfferData((prev) => ({
                        ...prev,
                        is_vendor_specific: !prev.is_vendor_specific,
                        vendor_list: !prev.is_vendor_specific
                          ? []
                          : prev.vendor_list,
                      }))
                    }
                  >
                    <div
                      className={`w-6 h-6 bg-white rounded-full transform transition-all duration-300 ${
                        offerData.is_vendor_specific
                          ? "translate-x-8"
                          : "translate-x-0"
                      }`}
                    ></div>
                  </div>
                </div>

                {offerData.is_vendor_specific && (
                  <div>
                    <label className="block text-sm font-semibold">
                      Select Vendors
                    </label>

                    {/* Search box */}
                    <input
                      type="text"
                      placeholder="Search vendor or restaurant..."
                      value={vendorSearch || ""}
                      onChange={(e) => setVendorSearch(e.target.value)}
                      className="w-full mb-2 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                    />

                    {/* Select All button */}
                    <button
                      type="button"
                      onClick={() => {
                        const allVendors = vendorsData.map((v) => ({
                          vendor_id: v._id,
                          status: "pending",
                        }));
                        setOfferData((prev) => ({
                          ...prev,
                          vendor_list:
                            prev.vendor_list.length === allVendors.length
                              ? []
                              : allVendors,
                        }));
                      }}
                      className="mb-2 px-3 py-1 rounded-lg bg-blue-500 text-white text-sm hover:bg-blue-600 transition"
                    >
                      {offerData.vendor_list.length === vendorsData.length
                        ? "Deselect All"
                        : "Select All"}
                    </button>

                    {/* Multi-select dropdown */}
                    <select
                      multiple
                      value={offerData.vendor_list.map((v) => v.vendor_id)}
                      onChange={(e) => {
                        const selectedValues = Array.from(
                          e.target.selectedOptions,
                          (option) => option.value
                        );
                        setOfferData((prev) => ({
                          ...prev,
                          vendor_list: selectedValues.map((id) => {
                            const existing = prev.vendor_list.find(
                              (v) => v.vendor_id === id
                            );
                            return (
                              existing || { vendor_id: id, status: "pending" }
                            );
                          }),
                        }));
                      }}
                      className="w-full px-4 py-3 border rounded-lg bg-white h-48"
                    >
                      {vendorsData
                        .filter((v) => {
                          const query = (vendorSearch || "").toLowerCase();
                          const vendorName = v.name || "";
                          const restaurantName = v.restaurant?.[0]?.name || "";
                          return (
                            vendorName.toLowerCase().includes(query) ||
                            restaurantName.toLowerCase().includes(query)
                          );
                        })
                        .map((v) => (
                          <option key={v._id} value={v._id}>
                            🍴 {v.restaurant?.[0]?.name || "Unnamed Restaurant"}{" "}
                            — 👤 {v.name || "Unnamed Vendor"}
                          </option>
                        ))}
                    </select>

                    {errors.vendor_list && (
                      <p className="text-red-500 text-sm">
                        {errors.vendor_list}
                      </p>
                    )}

                    {/* Selected vendors list with status */}
                    {/* <div className="mt-3 space-y-2">
                      {offerData.vendor_list.map((vendor, index) => {
                        const vendorInfo = vendorsData.find(
                          (v) => v._id === vendor.vendor_id
                        );
                        return (
                          <div
                            key={vendor.vendor_id}
                            className="flex items-center justify-between bg-gray-50 p-2 rounded"
                          >
                            <span className="text-gray-800 font-medium">
                              {vendorInfo?.name || vendor.vendor_id}
                            </span>
                            <select
                              value={vendor.status}
                              onChange={(e) => {
                                const newStatus = e.target.value;
                                setOfferData((prev) => {
                                  const updated = [...prev.vendor_list];
                                  updated[index] = {
                                    ...updated[index],
                                    status: newStatus,
                                  };
                                  return { ...prev, vendor_list: updated };
                                });
                              }}
                              className="border rounded px-2 py-1 text-sm"
                            >
                              <option value="pending">Pending</option>
                              <option value="active">Active</option>
                              <option value="deactive">Deactive</option>
                            </select>
                          </div>
                        );
                      })}
                    </div> */}
                  </div>
                )}
              </div>

              {/* Coupon Status */}
              <div className="flex justify-between bg-gray-50 p-3 rounded">
                <div>
                  <h4 className="font-semibold">Coupon Status</h4>
                  <p className="text-sm text-gray-600">Enable or disable</p>
                </div>
                <div
                  className={`w-16 h-8 flex items-center p-1 rounded-full cursor-pointer ${
                    offerData.status ? "bg-green-500" : "bg-gray-300"
                  }`}
                  onClick={() =>
                    setOfferData((prev) => ({
                      ...prev,
                      status: !prev.status,
                    }))
                  }
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full transform transition-all duration-300 ${
                      offerData.status ? "translate-x-8" : "translate-x-0"
                    }`}
                  ></div>
                </div>
              </div>
            </div>
          </section>

          {/* Usage Conditions */}
          <section className="space-y-6">
            <div className="pb-2 border-b border-gray-200 flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              <h3 className="text-lg font-semibold">Usage Conditions</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {[
                  { key: "new_users_only", label: "New Users Only" },
                  { key: "first_order_of_day", label: "First Order of Day" },
                  { key: "one_time_per_user", label: "One-Time Use" },
                  { key: "delivery_only", label: "Delivery Only" },
                  { key: "pickup_only", label: "Pickup Only" },
                ].map((c) => (
                  <label key={c.key} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={offerData.usage_conditions[c.key] || false}
                      onChange={() => toggleCondition(c.key)}
                      className="w-4 h-4 text-blue-600 border-gray-300"
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    value={offerData.usage_conditions.min_order_value || 0}
                    onChange={(e) =>
                      updateUsageField("min_order_value", e.target.value)
                    }
                    className="w-full px-4 py-3 border rounded-lg"
                  />
                  {errors.min_order_value && (
                    <p className="text-red-500 text-sm">
                      {errors.min_order_value}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    Specific Category
                  </label>
                  <select
                    value={offerData.usage_conditions.specific_category || ""}
                    onChange={(e) =>
                      updateUsageField("specific_category", e.target.value)
                    }
                    className="w-full px-4 py-3 border rounded-lg bg-white"
                  >
                    <option value="">All</option>
                    {dishCategories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    Offer Valid From
                  </label>
                  <input
                    type="date"
                    value={
                      offerData.usage_conditions.valid_from?.split("T")[0] || ""
                    }
                    onChange={(e) =>
                      updateUsageField("valid_from", e.target.value)
                    }
                    className="w-full px-4 py-3 border rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    Offer Valid Until
                  </label>
                  <input
                    type="date"
                    value={
                      offerData.usage_conditions.valid_until?.split("T")[0] ||
                      ""
                    }
                    onChange={(e) =>
                      updateUsageField("valid_until", e.target.value)
                    }
                    className="w-full px-4 py-3 border rounded-lg"
                  />
                  {errors.valid_until && (
                    <p className="text-red-500 text-sm">{errors.valid_until}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Usage Limits */}
          <section className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold">
                Max Usage Limit
              </label>
              <input
                type="number"
                name="max_usage_limit"
                value={offerData.max_usage_limit || ""}
                onChange={(e) =>
                  setOfferData((prev) => ({
                    ...prev,
                    max_usage_limit: parseInt(e.target.value || "0"),
                  }))
                }
                placeholder="0 = Unlimited"
                className="w-full px-4 py-3 border rounded-lg"
              />
            </div>
          </section>

          {/* Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {coupon ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditOffer;

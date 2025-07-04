import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiClose, mdiPlus, mdiTrashCan, mdiTag, mdiPercent, mdiCalendar, mdiStore } from '@mdi/js';

import apiRequest from '../../../lib/utils/apiInstance';
import { toast } from 'react-toastify';

const AddEditOffer = ({ isOpen, onClose, handleAddProductSubmit, restaurant_id, vendor_id, coupon }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [dishCategories, setDishCategories] = useState([]);
    const [vendorsData, setVendorsData] = useState([]);
    const [errors, setErrors] = useState({});
    console.log(coupon, 'this is the coupans data')

    const [offerData, setofferData] = useState({
        title: "",
        description: "",
        referral_code: "",
        discount_type: "",
        discount_price: "",
        is_vendor_specific: false,
        status: false,
        restaurant_id: restaurant_id || "",
        vendor_id: vendor_id || null,
        max_usage_limit: "",
        expires_at: "",
        usage_conditions: {
            new_users_only: false,
            min_order_value: "",
            first_order_of_day: false,
            specific_category: "",
            one_time_per_user: false,
            time_window_start: "",
            time_window_end: "",
            delivery_only: false,
            pickup_only: false,
            valid_days: [],
            valid_from: "",
            valid_until: "",
        }
    });


    // Effect to populate form data when editing
    useEffect(() => {
        if (coupon) {
            // Editing mode - populate form with existing coupon data
            setofferData({
                offer_id: coupon._id,
                title: coupon.title || "",
                description: coupon.description || "",
                referral_code: coupon.referral_code || "",
                discount_type: coupon.discount_type || "",
                discount_price: coupon.discount_price || "",
                is_vendor_specific: coupon.is_vendor_specific ?? false,
                status: coupon.status ?? false,
                restaurant_id: coupon.restaurant_id || restaurant_id || "",
                vendor_id: coupon.vendor_id || vendor_id || "",
                max_usage_limit: coupon.max_usage_limit || "",
                expires_at: coupon.expires_at || "",
                usage_conditions: {
                    new_users_only: coupon.usage_conditions?.new_users_only ?? false,
                    min_order_value: coupon.usage_conditions?.min_order_value || "",
                    first_order_of_day: coupon.usage_conditions?.first_order_of_day ?? false,
                    specific_category: coupon.usage_conditions?.specific_category || "",
                    one_time_per_user: coupon.usage_conditions?.one_time_per_user ?? false,
                    time_window_start: coupon.usage_conditions?.time_window_start || "",
                    time_window_end: coupon.usage_conditions?.time_window_end || "",
                    delivery_only: coupon.usage_conditions?.delivery_only ?? false,
                    pickup_only: coupon.usage_conditions?.pickup_only ?? false,
                    valid_days: coupon.usage_conditions?.valid_days || [],
                    valid_from: coupon.usage_conditions?.valid_from || "",
                    valid_until: coupon.usage_conditions?.valid_until || "",
                }
            });

        } else {
            // Adding mode - reset form to initial state
            setofferData({
                title: "",
                description: "",
                referral_code: "",
                discount_type: "",
                discount_price: "",
                // expiresAt: "",
                is_vendor_specific: false,
                status: false,
                restaurant_id: restaurant_id || "",
                vendor_id: vendor_id || null,
                usage_conditions: {
                    new_users_only: false,
                    min_order_value: "",
                    first_order_of_day: false,
                    specific_category: "",
                    one_time_per_user: false,
                    time_window_start: "",
                    time_window_end: "",
                    delivery_only: false,
                    pickup_only: false,
                }
            });
        }
    }, [coupon, restaurant_id, vendor_id]);

    // This useEffect is redundant since we're already setting these in the initial state
    // and in the editData effect. We can remove it.
    /*
    useEffect(() => {
        setofferData((prevData) => ({
            ...prevData,
            restaurant_id,
            vendor_id
        }));
    }, [restaurant_id, vendor_id])
    */
    const handleValidDaysChange = (day) => {
        const days = offerData.usage_conditions.valid_days || [];
        const updated = days.includes(day)
            ? days.filter((d) => d !== day)
            : [...days, day];
        updateUsageField("valid_days", updated);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categoriesResponse, vendorsResponse] = await Promise.all([
                    apiRequest('GET', '/dish-category/all'),
                    apiRequest('GET', '/vendor/all')
                ]);

                const categories = categoriesResponse.data?.data || [];
                const vendors = vendorsResponse.data?.data || [];

                if (!Array.isArray(categories) || !Array.isArray(vendors)) {
                    throw new Error("Invalid data format received from API");
                }

                setDishCategories(categories);
                setVendorsData(vendors);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, []);

    const validateForm = () => {
        let newErrors = {};

        if (!offerData.title.trim()) newErrors.title = "Title is required";
        if (!offerData.description.trim()) newErrors.description = "Description is required";
        if (!offerData.referral_code.trim()) {
            newErrors.referral_code = "Referral code is required";
        } else if (offerData.referral_code.length < 6 || offerData.referral_code.length > 12) {
            newErrors.referral_code = "Referral code must be between 6 to 12 characters long";
        } else if (!/[A-Za-z]/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code must contain at least one letter";
        } else if (!/\d/.test(offerData.referral_code)) {
        } else if (/\s/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code should not contain spaces";
        }

        if (!offerData.discount_type) newErrors.discount_type = "Discount type is required";
        // if (!offerData.discount_price.trim()) newErrors.discount_price = "Discount value is required";
        // if (!offerData.expiresAt) newErrors.expiresAt = "Expire is required";

        // Add validation for vendor_id when is_vendor_specific is true
        if (offerData.is_vendor_specific && !offerData.vendor_id) {
            newErrors.vendor_id = "Vendor selection is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value, type } = e.target;

        setofferData(prevData => ({
            ...prevData,
            [name]: type === 'number' ? parseFloat(value) || '' : value,
        }));
    };
    const toggleCondition = (key) => {
        setofferData(prevData => ({
            ...prevData,
            usage_conditions: {
                ...prevData.usage_conditions,
                [key]: !prevData.usage_conditions[key]
            }
        }));
    };

    const updateUsageField = (key, value) => {
        setofferData(prevData => ({
            ...prevData,
            usage_conditions: {
                ...prevData.usage_conditions,
                [key]: value
            }
        }));
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        // if (!validateForm()) {
        //     toast.error("Please fix the errors before submitting.");
        //     return;
        // }

        // Log the final data before submission to verify vendor_id is included
        console.log("Submitting data:", offerData);

        try {
            let response = null;

            if (offerData.offer_id) {
                response = await apiRequest('POST', '/offers/update', offerData);
            } else {
                response = await apiRequest('POST', '/offers', offerData);
            }

            console.log("API Response:", response);

            if (response?.data?.status === 'success' || response?.data?.statusCode === 200) {
                toast.success(response.data.message ?? "Offer updated successfully!");
                onClose();
            } else {
                toast.error(response?.data?.message ?? "Failed to update offer.");
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error('Something went wrong, please try again later.');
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
                            <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold">Coupon Name</label>
                                <input
                                    name="title"
                                    value={offerData.title}
                                    onChange={handleChange}
                                    placeholder="Enter coupon name"
                                    className="w-full px-4 py-3 border rounded-lg"
                                />
                                {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold">Description</label>
                                <input
                                    name="description"
                                    value={offerData.description}
                                    onChange={handleChange}
                                    placeholder="Brief description"
                                    className="w-full px-4 py-3 border rounded-lg"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold">Referral Code</label>
                                <input
                                    name="referral_code"
                                    value={offerData.referral_code}
                                    onChange={handleChange}
                                    placeholder="SAVE20"
                                    className="w-full px-4 py-3 border rounded-lg font-mono"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Discount Settings */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <Icon path={mdiPercent} size={0.8} className="text-green-600" />
                            <h3 className="text-lg font-semibold text-gray-800">Discount Settings</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold">Discount Type</label>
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
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold">Discount Value</label>
                                <input
                                    type="number"
                                    name="discount_price"
                                    value={offerData.discount_price}
                                    onChange={handleChange}
                                    placeholder="20 or 500"
                                    className="w-full px-4 py-3 border rounded-lg"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Vendor Settings */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <Icon path={mdiStore} size={0.8} className="text-purple-600" />
                            <h3 className="text-lg font-semibold text-gray-800">Vendor & Status</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                {/* Vendor Toggle */}
                                <div className="flex justify-between bg-gray-50 p-3 rounded">
                                    <div>
                                        <h4 className="font-semibold text-gray-800">Vendor Specific</h4>
                                        <p className="text-sm text-gray-600">Limit to specific vendor</p>
                                    </div>
                                    <div
                                        className={`w-16 h-8 flex items-center p-1 rounded-full cursor-pointer ${offerData.is_vendor_specific ? "bg-blue-500" : "bg-gray-300"
                                            }`}
                                        onClick={() =>
                                            setofferData((prev) => ({
                                                ...prev,
                                                is_vendor_specific: !prev.is_vendor_specific,
                                            }))
                                        }
                                    >
                                        <div
                                            className={`w-6 h-6 bg-white rounded-full transform transition-all duration-300 ${offerData.is_vendor_specific ? "translate-x-8" : "translate-x-0"
                                                }`}
                                        ></div>
                                    </div>
                                </div>

                                {/* Vendor Dropdown */}
                                {offerData.is_vendor_specific && (
                                    <div>
                                        <label className="block text-sm font-semibold">Select Vendor</label>
                                        <select
                                            name="vendor_id"
                                            value={offerData.vendor_id}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border rounded-lg bg-white"
                                        >
                                            <option value="">Choose</option>
                                            {vendorsData.map((v) => (
                                                <option key={v._id} value={v._id}>{v.name}</option>
                                            ))}
                                        </select>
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
                                    className={`w-16 h-8 flex items-center p-1 rounded-full cursor-pointer ${offerData.status ? "bg-green-500" : "bg-gray-300"
                                        }`}
                                    onClick={() =>
                                        setofferData((prev) => ({
                                            ...prev,
                                            status: !prev.status,
                                        }))
                                    }
                                >
                                    <div
                                        className={`w-6 h-6 bg-white rounded-full transform transition-all duration-300 ${offerData.status ? "translate-x-8" : "translate-x-0"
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
                            {/* Checkboxes */}
                            <div className="space-y-4">
                                {[
                                    { key: "new_users_only", label: "New Users Only" },
                                    { key: "first_order_of_day", label: "First Order of Day" },
                                    { key: "one_time_per_user", label: "One-Time Use" },
                                    { key: "delivery_only", label: "Delivery Only" },
                                    { key: "pickup_only", label: "Pickup Only" }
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

                            {/* Fields */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold">Min Order Value (₹)</label>
                                    <input
                                        type="number"
                                        value={offerData.usage_conditions.min_order_value || ''}
                                        onChange={(e) => updateUsageField("min_order_value", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Specific Category</label>
                                    <select
                                        value={offerData.usage_conditions.specific_category || ''}
                                        onChange={(e) => updateUsageField("specific_category", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg bg-white"
                                    >
                                        <option value="">All</option>
                                        {dishCategories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Valid Time Start</label>
                                    <input
                                        type="datetime-local"
                                        value={offerData.usage_conditions.time_window_start || ''}
                                        onChange={(e) => updateUsageField("time_window_start", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Valid Time End</label>
                                    <input
                                        type="datetime-local"
                                        value={offerData.usage_conditions.time_window_end || ''}
                                        onChange={(e) => updateUsageField("time_window_end", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Offer Valid From</label>
                                    <input
                                        type="date"
                                        value={offerData.usage_conditions.valid_from?.split("T")[0] || ""}
                                        onChange={(e) => updateUsageField("valid_from", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Offer Valid Until</label>
                                    <input
                                        type="date"
                                        value={offerData.usage_conditions.valid_until?.split("T")[0] || ""}
                                        onChange={(e) => updateUsageField("valid_until", e.target.value)}
                                        className="w-full px-4 py-3 border rounded-lg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold">Valid Days</label>
                                    <div className="flex flex-wrap gap-2">
                                        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
                                            <label key={day} className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={offerData.usage_conditions.valid_days?.includes(day)}
                                                    onChange={() => handleValidDaysChange(day)}
                                                    className="w-4 h-4"
                                                />
                                                <span>{day}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Usage Limits */}
                    <section className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold">Max Usage Limit</label>
                            <input
                                type="number"
                                name="max_usage_limit"
                                value={offerData.max_usage_limit || ""}
                                onChange={(e) =>
                                    setofferData((prev) => ({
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
                        <button type="button" onClick={onClose} className="px-6 py-3 border rounded-lg">
                            Cancel
                        </button>
                        <button type="submit" className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            {coupon ? "Update Coupon" : "Create Coupon"}
                        </button>
                    </div>
                </form>
            </div>
        </div>

    );
};

export default AddEditOffer;
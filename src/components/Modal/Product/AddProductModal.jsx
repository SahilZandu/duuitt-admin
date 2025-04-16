import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "@mdi/react";
import { mdiClose, mdiPencil } from "@mdi/js";
import apiRequest from "../../../lib/utils/apiInstance";
import { toast } from "react-toastify";


const AddProductModal = ({ isOpen, onClose, handleAddProductSubmit, restaurant_id,
    vendor_id, editData }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [dishCategories, setDishCategories] = useState([]);

    const [productData, setProductData] = useState({
        dish_category_id: "",
        name: "",
        description: "",
        selling_price: "",
        base_price: "",
        tag: "",
        variants: [],
        product_type: "",
        // product_timing: "",
        veg_nonveg: "",
        image: null,
        addon: [],
        status: false
    });
    useEffect(() => {
        const fetchDishCategories = async () => {
            try {
                const response = await apiRequest('GET', '/dish-category/all');

                const categories = response.data?.data || [];

                if (!Array.isArray(categories)) {
                    throw new Error("Invalid data format received from API");
                }

                setDishCategories(categories); // Update state with categories

            } catch (error) {
                console.error("Error fetching dish categories:", error);
            }
        };

        fetchDishCategories();
    }, []);
    useEffect(() => {
        if (editData) {
            setProductData({
                dish_category_id: editData.dish_category_id || "",
                name: editData.name || "",
                description: editData.description || "",
                selling_price: editData.selling_price || "",
                base_price: editData.base_price || "",
                tag: editData.tag || "",
                variants: editData.variants || [],
                product_type: editData.product_type || "simple",
                veg_nonveg: editData.veg_nonveg || "",
                image: editData.image || null,
                addon: editData.addon || [],
                status: editData.status ?? false,
                dish_item_id: editData._id
            });

            // Ensure image preview is updated
            if (editData.image) {
                const baseURL = import.meta.env.VITE_API_BASE_URL || "https://duuitt.hashsoft.io/"; // Fallback URL
                const imageUrl = `${baseURL}/${editData.image}`.replace(/([^:]\/)\/+/g, "$1"); // Remove double slashes
                console.log("Image URL:", imageUrl); // Debugging
                setSelectedImage(imageUrl);
            }
        }
    }, [editData]);





    useEffect(() => {
        setProductData((prevData) => ({
            ...prevData,
            restaurant_id,
            vendor_id
        }));
    }, [restaurant_id, vendor_id]);

    const handleImageChange = (event) => {
        const file = event.target.files[0]; // Get the first file

        if (file) {
            // Preview Image
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);

            // Save File to State
            setProductData((prevData) => ({
                ...prevData,
                image: file, // Ensure this updates correctly
            }));
        }
    };


    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    if (!isOpen) return null;
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!timingData.openTime || !timingData.closeTime) {
            toast.error('Please fill all required fields');
            return;
        }

        const formData = new FormData();
        formData.append('restaurant_id', restaurant_id);
        formData.append('is_all_day', timingData.day === "All Days" ? true : false);

        if (timingData.day === "All Days") {
            formData.append(
                'timings',
                JSON.stringify({
                    all_days: {
                        outlet_status: timingData.status === "Active",
                        timings: [
                            {
                                days_of_week: [0, 1, 2, 3, 4, 5, 6], // Sunday-Saturday
                                is_edit_delete: true,
                                open_times: timingData.openTime,
                                close_time: timingData.closeTime,
                            },
                        ],
                    },
                })
            );
        } else {
            const dayIndex = getDayIndex(timingData.day);
            formData.append(
                'timings',
                JSON.stringify({
                    specified: [
                        {
                            outlet_status: timingData.status === "Active",
                            timings: [
                                {
                                    days_of_week: dayIndex,
                                    is_edit_delete: true,
                                    open_times: timingData.openTime,
                                    close_time: timingData.closeTime,
                                },
                            ],
                        },
                    ],
                })
            );
        }

        try {
            const response = await fetch('/api/restaurant/add-restaurant-timings', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                toast.success('Timing added successfully');
                onClose();
            } else {
                toast.error(result.message || 'Failed to add timing');
            }
        } catch (error) {
            console.error('Error submitting timing:', error);
            toast.error('Something went wrong, please try again later.');
        }
    };

    // Helper function to get the day index (Sunday = 0, Monday = 1, ..., Saturday = 6)
    const getDayIndex = (day) => {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        return days.indexOf(day);
    };






    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-xl font-semibold mb-4">
                    {editData ? "Edit Product" : "Add Product"}
                </h2>


                <form onSubmit={handleFormSubmit}>
                    {/* Image Upload */}
                    <div className="flex justify-left mb-6 mt-2">
                        <div className="relative w-32 h-32">
                            <img
                                src={selectedImage || `${import.meta.env.BASE_URL}src/assets/Images/products/addProduct.jpeg`}
                                alt="Product"
                                crossOrigin="anonymous"
                                className="w-full h-full rounded-full object-cover"
                            />

                            <input
                                type="file"
                                name="image"
                                id="image-upload"
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleImageChange}
                            />
                            <label
                                htmlFor="image-upload"
                                className="absolute bottom-0 right-0 bg-green-500 flex items-center justify-center text-white p-1 cursor-pointer rounded-full"
                            >
                                <Icon path={mdiPencil} size={1} color="white" />
                            </label>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5">
                        <div>
                            <label className="block py-1 text-sm font-semibold">Select Dish</label>
                            <select
                                name="dish_category_id"
                                value={productData.dish_category_id}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Dish</option>
                                {dishCategories.map((category) => (
                                    <option key={category._id} value={category._id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Title</label>
                            <input
                                type="text"
                                name="name"
                                value={productData.name}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Description</label>
                            <input
                                type="text"
                                name="description"
                                value={productData.description}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>

                        {/* <div>
                            <label className="block py-1 text-sm font-semibold">Product Timing</label>
                            <select
                                name="product_timing"
                                value={productData.product_timing}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Timing</option>
                                <option value="12:00">12:00</option>
                                <option value="13:00">13:00</option>
                            </select>
                        </div> */}

                        <div>
                            <label className="block py-1 text-sm font-semibold">Base Price</label>
                            <input
                                type="number"
                                name="base_price"
                                value={productData.base_price}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Selling Price</label>
                            <input
                                type="number"
                                name="selling_price"
                                value={productData.selling_price}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Tag</label>
                            <select
                                name="tag"
                                value={productData.tag}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Tag</option>
                                <option value="mostly_order">Mostly Order</option>
                                <option value="chef_special">Chef's Special</option>
                                <option value="best_selling">Best Selling</option>
                            </select>
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Product Type</label>
                            <select
                                name="product_type"
                                value={productData.product_type}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Type</option>
                                <option value="simple">Simple</option>
                                <option value="variable">Variable</option>
                            </select>
                        </div>
                        <div className="d-flex flex-col">
                            <label
                                htmlFor="veg_nonveg"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Food Type
                            </label>
                            <select
                                id="veg_nonveg"
                                name="veg_nonveg"
                                value={productData.veg_nonveg} onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            >
                                <option value="">Select Food Type</option>
                                <option value="veg">Veg</option>
                                <option value="non-veg">Non-veg</option>
                                <option value="egg">Egg</option>
                            </select>
                        </div>
                        {/* <div className="d-flex flex-col">
                            <label
                                htmlFor="add_on_status"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Addon Type
                            </label>
                            <select
                                id="add_on_status"
                                name="add_on_status"
                                value={productData.add_on_status} onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            >
                                <option value="">Select Addon Type</option>
                                <option value="on">AddOn</option>
                                <option value="off">NoAddOn</option>
                            </select>
                        </div> */}
                        <div className="d-flex flex-col">
                            <label
                                htmlFor="is_online"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Inactive/Active
                            </label>
                            <div className="flex items-center mt-4 gap-[10px]">
                                <div
                                    className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${productData.status ? "bg-green-500" : "bg-gray-300"
                                        }`}
                                    onClick={() => setProductData({ ...productData, status: !productData.status })}
                                >
                                    <div
                                        className={`w-6 h-6 bg-white rounded-full shadow-md transform duration-300 ${productData.status ? "translate-x-8" : "translate-x-0"
                                            }`}
                                    ></div>
                                </div>
                                <span>{productData.status ? "Open" : "Closed"}</span>
                            </div>
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="mb-4 float-end bg-gray-400 text-white py-2 rounded-md hover:bg-green-600 transition"
                    >
                        Add Product
                    </button>

                </form>
            </div>
        </div>
    );
};

export default AddProductModal;

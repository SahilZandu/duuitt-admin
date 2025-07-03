import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "@mdi/react";
import { mdiClose, mdiPencil, mdiPlus, mdiDelete } from "@mdi/js";
import apiRequest from "../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const AddProductModal = ({ isOpen, onClose, handleAddProductSubmit, restaurant_id,
    vendor_id, editData }) => {
    console.log(editData, ' This is the edit data');
    const [selectedImage, setSelectedImage] = useState(null);
    const [dishCategories, setDishCategories] = useState([]);
    const [addonType, setAddonType] = useState('');
    const [isPriceRelated, setIsPriceRelated] = useState('');
    const [maxSelectionLimit, setMaxSelectionLimit] = useState(1);
    const [addonGroupName, setAddonGroupName] = useState('');
    const [addonItems, setAddonItems] = useState([{ name: "", price: "", id: 0 }]);

    // New state for variants and combinations
    const [variantGroups, setVariantGroups] = useState([]);
    const [combinations, setCombinations] = useState([]);

    const [productData, setProductData] = useState({
        dish_category_id: "",
        name: "",
        description: "",
        selling_price: "",
        base_price: "",
        tag: "",
        variants: [],
        combinations: [],
        product_type: "simple",
        veg_nonveg: "",
        image: null,
        addon: [],
        status: true,
        in_stock: true,
        recomended: false
    });
    useEffect(() => {
        if (!isOpen) {
            setProductData({
                dish_category_id: "",
                name: "",
                description: "",
                selling_price: "",
                base_price: "",
                tag: "",
                variants: [],
                combinations: [],
                product_type: "simple",
                veg_nonveg: "",
                image: null,
                addon: [],
                status: true,
                in_stock: true,
                recomended: false
            });
            setVariantGroups([]);
            setCombinations([]);
            setAddonType('');
            setAddonGroupName('');
            setMaxSelectionLimit(1);
            setIsPriceRelated('');
            setAddonItems([{ name: "", price: "", id: 0 }]);
            setSelectedImage(null);
        }
    }, [isOpen]);


    useEffect(() => {
        const fetchDishCategories = async () => {
            try {
                const response = await apiRequest('GET', '/dish-category/all');
                const categories = response.data?.data || [];

                if (!Array.isArray(categories)) {
                    throw new Error("Invalid data format received from API");
                }

                setDishCategories(categories);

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
                combinations: editData.combinations || [],
                product_type: editData.product_type || "simple",
                veg_nonveg: editData.veg_nonveg || "",
                image: editData.image || null,
                addon: editData.addon || [],
                status: editData.status ?? true,
                in_stock: editData.in_stock ?? true,
                recomended: editData.recomended ?? false,
                dish_item_id: editData._id
            });

            // Set variant groups and combinations for editing
            if (editData.variants && editData.variants.length > 0) {
                setVariantGroups(editData.variants);
            }
            if (editData.combinations && editData.combinations.length > 0) {
                setCombinations(editData.combinations);
            }

            // Set addon data for editing
            if (editData.addon && editData.addon.length > 0) {
                const firstAddon = editData.addon[0];
                setAddonType('AddonAdd');
                setAddonGroupName(firstAddon.group || '');
                setMaxSelectionLimit(parseInt(firstAddon.max_selection) || 1);
                setIsPriceRelated(firstAddon.is_price_related ? 'pricable' : 'nonpricable');
                setAddonItems(firstAddon.addon || [{ name: "", price: "", id: 0 }]);
            }

            // Handle image preview
            if (editData.image) {
                const baseURL = import.meta.env.VITE_API_BASE_URL || "https://duuitt.hashsoftware.com//";
                const imageUrl = `${baseURL}/${editData.image}`.replace(/([^:]\/)\/+/g, "$1");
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
    useEffect(() => {
        if (onClose) {
            editData = [];

        }
    })

    const handleImageChange = (event) => {
        const file = event.target.files[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);

            setProductData((prevData) => ({
                ...prevData,
                image: file,
            }));
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProductData((prevData) => ({
            ...prevData,
            [name]: type === 'checkbox' ? checked : value,
        }));

        if (name === "add_on_status") {
            setAddonType(value);
        }
    };

    // Variant management functions
    const addVariantGroup = () => {
        const newGroup = {
            id: variantGroups.length,
            group: `Group ${variantGroups.length + 1}`,
            variant: [{ name: "", id: 0 }]
        };
        setVariantGroups([...variantGroups, newGroup]);
    };

    const updateVariantGroup = (groupIndex, field, value) => {
        const updated = [...variantGroups];
        updated[groupIndex][field] = value;
        setVariantGroups(updated);
    };

    const addVariantToGroup = (groupIndex) => {
        const updated = [...variantGroups];
        const newVariantId = updated[groupIndex].variant.length;
        updated[groupIndex].variant.push({ name: "", id: newVariantId });
        setVariantGroups(updated);
    };

    const updateVariant = (groupIndex, variantIndex, field, value) => {
        const updated = [...variantGroups];
        updated[groupIndex].variant[variantIndex][field] = value;
        setVariantGroups(updated);
    };

    const removeVariantGroup = (groupIndex) => {
        const updated = variantGroups.filter((_, index) => index !== groupIndex);
        setVariantGroups(updated);
    };

    const removeVariant = (groupIndex, variantIndex) => {
        const updated = [...variantGroups];
        updated[groupIndex].variant = updated[groupIndex].variant.filter((_, index) => index !== variantIndex);
        setVariantGroups(updated);
    };

    // Generate combinations automatically
    const generateCombinations = () => {
        if (variantGroups.length < 2) return;

        const newCombinations = [];
        const firstGroup = variantGroups[0];
        const secondGroup = variantGroups[1];

        firstGroup.variant.forEach(firstVariant => {
            secondGroup.variant.forEach(secondVariant => {
                newCombinations.push({
                    first_gp: firstVariant.name,
                    second_gp: secondVariant.name,
                    price: 0
                });
            });
        });

        setCombinations(newCombinations);
    };

    const updateCombinationPrice = (index, price) => {
        const updated = [...combinations];
        updated[index].price = parseFloat(price) || 0;
        setCombinations(updated);
    };
    const handleModalClose = () => {
        setProductData({});
        setIsActive(false);
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        // Append basic product data
        formData.append('restaurant_id', restaurant_id);
        formData.append('vendor_id', vendor_id);
        formData.append('dish_category_id', productData.dish_category_id);
        formData.append('name', productData.name);
        formData.append('description', productData.description);
        formData.append('selling_price', productData.selling_price);
        formData.append('base_price', productData.base_price);
        formData.append('tag', productData.tag);
        formData.append('product_type', productData.product_type);
        formData.append('veg_nonveg', productData.veg_nonveg);
        formData.append('status', productData.status);
        formData.append('in_stock', productData.in_stock);
        formData.append('recomended', productData.recomended);

        // Handle image file
        if (productData.image) {
            formData.append('image', productData.image);
        }

        // Handle variants
        if (variantGroups && variantGroups.length > 0) {
            formData.append('variants', JSON.stringify(variantGroups));
        }

        // Handle combinations
        if (combinations && combinations.length > 0) {
            formData.append('combinations', JSON.stringify(combinations));
        }

        // Handle addon
        if (addonType === "AddonAdd" && addonGroupName && addonItems.length > 0) {
            const addonData = [{
                id: 1,
                group: addonGroupName,
                max_selection: maxSelectionLimit.toString(),
                is_price_related: isPriceRelated === "pricable",
                addon: addonItems.map((item, index) => ({
                    name: item.name,
                    price: isPriceRelated === "pricable" ? item.price : "0",
                    id: index
                }))
            }];
            formData.append("addon", JSON.stringify(addonData));
        }

        // If editing, include the dish_item_id
        if (editData && productData.dish_item_id) {
            formData.append('dish_item_id', productData.dish_item_id);
        }

        try {
            const url = editData ? `/food-item/${productData.dish_item_id}` : 'food-item';

            const response = productData.dish_category_id
                ? await apiRequest('POST', '/food-item/update', formData)
                : await apiRequest('POST', '/food-item', formData);

            console.log(response, 'this is the response data');

            const status = response.data?.statusCode;
            const message = response.data?.message || 'Failed to save product';

            if (status === 200 || status === 201) {
                toast.success(editData ? 'Product updated successfully' : 'Product added successfully');
                onClose();
                handleAddProductSubmit?.(response.data);
                handleModalClose?.();
            } else {
                toast.error(message);
            }
        } catch (error) {
            console.error('Error submitting product:', error);
            // Prevent duplicate error toast
            // if (error?.message && !error.message.includes('already shown')) {
            //     toast.error('Something went wrong, please try again later.');
            // }
        }


    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[900px] relative max-h-[90vh] overflow-y-auto">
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

                <form onSubmit={handleSubmit}>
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
                        {/* Basic Product Information */}
                        <div>
                            <label className="block py-1 text-sm font-semibold">Select Dish</label>
                            <select
                                name="dish_category_id"
                                value={productData.dish_category_id}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                required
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
                                required
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block py-1 text-sm font-semibold">Description</label>
                            <textarea
                                name="description"
                                value={productData.description}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                rows="3"
                            />
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Base Price</label>
                            <input
                                type="number"
                                name="base_price"
                                value={productData.base_price}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                required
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
                                required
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
                                <option value="Spicy">Spicy</option>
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
                                <option value="simple">Simple</option>
                                <option value="variable">Variable</option>
                            </select>
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Food Type</label>
                            <select
                                name="veg_nonveg"
                                value={productData.veg_nonveg}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                required
                            >
                                <option value="">Select Food Type</option>
                                <option value="veg">Veg</option>
                                <option value="non-veg">Non-veg</option>
                                <option value="egg">Egg</option>
                            </select>
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Addon Type</label>
                            <select
                                name="add_on_status"
                                value={addonType}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Addon Type</option>
                                <option value="AddonAdd">AddonAdd</option>
                                <option value="Noaddon">NoAddOn</option>
                            </select>
                        </div>

                        {/* Status toggles */}
                        <div className="flex items-center gap-4">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="status"
                                    checked={productData.status}
                                    onChange={handleChange}
                                    className="mr-2"
                                />
                                Active
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="in_stock"
                                    checked={productData.in_stock}
                                    onChange={handleChange}
                                    className="mr-2"
                                />
                                In Stock
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="recomended"
                                    checked={productData.recomended}
                                    onChange={handleChange}
                                    className="mr-2"
                                />
                                Recommended
                            </label>
                        </div>
                    </div>

                    {/* Variants Section - Only show for variable products */}
                    {productData.product_type === "variable" && (
                        <div className="mt-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Product Variants</h3>
                                <button
                                    type="button"
                                    onClick={addVariantGroup}
                                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2"
                                >
                                    <Icon path={mdiPlus} size={0.8} />
                                    Add Variant Group
                                </button>
                            </div>

                            {variantGroups.map((group, groupIndex) => (
                                <div key={groupIndex} className="border p-4 rounded-md mb-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <input
                                            type="text"
                                            placeholder="Group Name"
                                            value={group.group}
                                            onChange={(e) => updateVariantGroup(groupIndex, 'group', e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-md"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeVariantGroup(groupIndex)}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <Icon path={mdiDelete} size={1} />
                                        </button>
                                    </div>

                                    {group.variant.map((variant, variantIndex) => (
                                        <div key={variantIndex} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                placeholder="Variant Name"
                                                value={variant.name}
                                                onChange={(e) => updateVariant(groupIndex, variantIndex, 'name', e.target.value)}
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                                            />
                                            <input
                                                type="number"
                                                placeholder="ID"
                                                value={variant.id}
                                                onChange={(e) => updateVariant(groupIndex, variantIndex, 'id', parseInt(e.target.value) || 0)}
                                                className="w-20 px-3 py-2 border border-gray-300 rounded-md"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeVariant(groupIndex, variantIndex)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <Icon path={mdiDelete} size={0.8} />
                                            </button>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() => addVariantToGroup(groupIndex)}
                                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-sm"
                                    >
                                        Add Variant
                                    </button>
                                </div>
                            ))}

                            {variantGroups.length >= 2 && (
                                <div className="mt-4">
                                    <button
                                        type="button"
                                        onClick={generateCombinations}
                                        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
                                    >
                                        Generate Combinations
                                    </button>
                                </div>
                            )}

                            {combinations.length > 0 && (
                                <div className="mt-6">
                                    <h4 className="text-md font-semibold mb-3">Price Combinations</h4>
                                    {combinations.map((combo, index) => (
                                        <div key={index} className="flex gap-2 mb-2 items-center">
                                            <span className="flex-1">{combo.first_gp} + {combo.second_gp}</span>
                                            <input
                                                type="number"
                                                placeholder="Price"
                                                value={combo.price}
                                                onChange={(e) => updateCombinationPrice(index, e.target.value)}
                                                className="w-24 px-3 py-2 border border-gray-300 rounded-md"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Addon Section */}
                    {addonType === "AddonAdd" && (
                        <div className="mt-6">
                            <h3 className="text-lg font-semibold mb-4">Addon Configuration</h3>

                            <div className="grid md:grid-cols-2 grid-cols-1 gap-4 mb-4">
                                <div>
                                    <label className="block py-1 text-sm font-semibold">Addon Group Name</label>
                                    <input
                                        type="text"
                                        value={addonGroupName}
                                        onChange={(e) => setAddonGroupName(e.target.value)}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block py-1 text-sm font-semibold">Max Selection Limit</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={maxSelectionLimit}
                                        onChange={(e) => {
                                            const value = parseInt(e.target.value, 10);
                                            setMaxSelectionLimit(value);
                                            if (addonItems.length > value) {
                                                setAddonItems(addonItems.slice(0, value));
                                            }
                                        }}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block py-1 text-sm font-semibold">Is Price Related</label>
                                    <select
                                        value={isPriceRelated}
                                        onChange={(e) => setIsPriceRelated(e.target.value)}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                        required
                                    >
                                        <option value="">Select Option</option>
                                        <option value="pricable">Pricable</option>
                                        <option value="nonpricable">Non Pricable</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-md font-semibold mb-2">Addon Items</h4>
                                {addonItems.map((item, index) => (
                                    <div key={index} className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            placeholder="Addon Product Name"
                                            value={item.name}
                                            onChange={(e) => {
                                                const updated = [...addonItems];
                                                updated[index].name = e.target.value;
                                                setAddonItems(updated);
                                            }}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                            required
                                        />
                                        {isPriceRelated === "pricable" && (
                                            <input
                                                type="number"
                                                placeholder="Price"
                                                value={item.price}
                                                onChange={(e) => {
                                                    const updated = [...addonItems];
                                                    updated[index].price = e.target.value;
                                                    setAddonItems(updated);
                                                }}
                                                className="w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                            />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const updated = addonItems.filter((_, i) => i !== index);
                                                setAddonItems(updated);
                                            }}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            <Icon path={mdiDelete} size={0.8} />
                                        </button>
                                    </div>
                                ))}

                                {addonItems.length < maxSelectionLimit && (
                                    <button
                                        type="button"
                                        className="mt-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2"
                                        onClick={() => setAddonItems([...addonItems, { name: "", price: "", id: addonItems.length }])}
                                    >
                                        <Icon path={mdiPlus} size={0.8} />
                                        Add More
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-4 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                        >
                            {editData ? "Update Product" : "Add Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProductModal;
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiClose, mdiPlus, mdiTrashCan } from '@mdi/js';
import apiRequest from '../../../lib/utils/apiInstance';
import { toast } from 'react-toastify';

const AddMultipleProduct = ({ isOpen, onClose,handleAddMultipleProductSubmit, restaurant_id,
    vendor_id }) => {
    const [dishCategories, setDishCategories] = useState([]);
    const [products, setProducts] = useState([
        { dish_category_id: '', title: '', selling_price: '', veg_nonveg: '' }
    ]);

    const handleInputChange = (index, field, value) => {
        const newProducts = [...products];
        newProducts[index][field] = value;
        setProducts(newProducts);
    };

    const handleAddMore = () => {
        setProducts([...products, { dish_category_id: '', title: '', selling_price: '', veg_nonveg: '' }]);
    };

    const handleChange = (index, field, value) => {
        const updatedProducts = [...products];
        updatedProducts[index][field] = value;
        setProducts(updatedProducts);
    };


    const handleRemove = (index) => {
        const newProducts = products.filter((_, i) => i !== index);
        setProducts(newProducts);
    };

    const handleModalClose = () => {
        setProducts([{ dish_category_id: '', title: '', selling_price: '', veg_nonveg: '' }]); // Reset on close
        onClose();
    };
    useEffect(() => {
        if (isOpen) { // Fetch only when modal is open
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
        }
    }, [isOpen]);
    const handleSaveProducts = async () => {
        // Format the products correctly
        const formattedProducts = products.map(product => ({
            restaurant_id: restaurant_id,
            vendor_id: vendor_id,
            dish_category_id: product.dish_category_id,
            name: product.title,
            selling_price: product.selling_price,
            veg_nonveg: product.veg_nonveg,
            variants: "[]",
            in_stock: true,
            addon: "[]",
            status: "true",
            product_type: "simple",
            combinations: "[]"
        }));

        try {
            const response = await apiRequest('POST', '/dish-item/create-multiple', formattedProducts, {
                headers: { 'Content-Type': 'application/json' }
            });
            if (response?.statusCode === 200 || response?.status === 201) {
                toast.success(response?.message || "Product created successfully");
            } else {
                toast.error(response?.message || "Failed to create dish item");
            }
            handleModalClose();
            handleAddMultipleProductSubmit()
        } catch (error) {
            console.error('Error saving products:', error);
        }
    };





    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={handleModalClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 px-2 py-2"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-2xl font-semibold mb-6"> Add Multiple Products</h2>

                {products.map((product, index) => (
                    <div key={index} className="grid md:grid-cols-2 grid-cols-1 gap-5 mb-4 border p-6 rounded-lg relative">
                        {index > 0 && (
                            <button
                                onClick={() => handleRemove(index)}
                                className="absolute top-0 right-0 bg-red-500 text-white text-lg hover:bg-red-700 py-1.5 px-1.5 rounded-tl rounded-br"
                            >
                                <Icon path={mdiTrashCan} size="1em" />
                            </button>
                        )}
                        <div className="d-flex flex-col">
                            <label className="block py-1 text-sm font-semibold">Select Dish</label>
                            <select
                                name="dish_category_id"
                                value={product.dish_category_id}
                                onChange={(e) => handleChange(index, 'dish_category_id', e.target.value)}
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
                        <div className="d-flex flex-col">
                            <label className="block py-1 text-sm font-semibold">Title</label>
                            <input
                                type="text"
                                value={product.title}
                                onChange={(e) => handleInputChange(index, 'title', e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                        <div className="d-flex flex-col">
                            <label className="block text-sm font-medium">Selling Price</label>
                            <input
                                type="number"
                                value={product.selling_price}
                                onChange={(e) => handleInputChange(index, 'selling_price', e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                        </div>
                        <div className="d-flex flex-col">
                            <label className="block text-sm font-medium">Food Type</label>
                            <select
                                value={product.veg_nonveg}
                                onChange={(e) => handleInputChange(index, 'veg_nonveg', e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Food Type</option>
                                <option value="veg">Veg</option>
                                <option value="non-veg">Non-veg</option>
                                <option value="egg">Egg</option>
                            </select>
                        </div>
                    </div>
                ))}

                {/* Add More Button */}
                <button
                    onClick={handleAddMore}
                    className="flex items-center bg-blue-500 text-white px-2.5 py-1.5 rounded-md mb-3"
                >
                    <Icon path={mdiPlus} size={1} className="mr-2" />
                    Add More
                </button>

                <div className="flex justify-end">
                    <button onClick={handleModalClose} className="mr-4 px-4 py-2 bg-gray-500 text-white rounded-md">Cancel</button>
                    <button onClick={handleSaveProducts} className="px-4 py-2 bg-green-600 text-white rounded-md">Save Product</button>
                </div>
            </div>
        </div>
    );
};

export default AddMultipleProduct;

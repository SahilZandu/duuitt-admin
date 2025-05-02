import { useLocation, useNavigate } from "react-router-dom";

const ViewOrderDetails = () => {
    const location = useLocation();
    const orderData = location.state?.order;
    console.log(orderData, 'this is the order data');
    const navigate = useNavigate();


    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Orders Details</h1>
                <div className="flex items-center">
                    <button type="button" onClick={() => navigate('/organization/list')} class="text-gray-900 float-start hover:text-white border border-gray-800 hover:bg-gray-900 focus:ring-4 focus:outline-none focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-gray-600 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-800"><i className="mdi mdi-arrow-left"></i>Back</button>
                </div>
            </div>


            {orderData ? (
                <div className="grid gap-4 md:grid-cols-2">
                    {/* Order Details Section */}
                    <div className="border p-4 rounded-md bg-gray-100/80">
                        <h3 className="text-lg font-semibold mb-2">Order Details</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="w-full">
                                <label className="block text-sm font-medium">Invoice Number</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.invoice_no} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Created At</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={new Date(orderData.createdAt).toLocaleString()} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Status</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.status} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Order Subtotal</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.item_sub_total_amount} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Packing Fee</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.packing_fee} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Grand Total</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.total_amount} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Subtotal After Discount</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.after_discount_sub_amt} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Coupon Code</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.coupon_code} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Coupon Discount</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.coupon_amount} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Tax Amount</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.tax_amount} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Delivery Time</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={new Date(orderData.delivery_time).toLocaleString()} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Distance from Customer</label>
                                <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.distance_from_customer} disabled />
                            </div>

                        </div>
                    </div>

                    {/* Payment Details Section */}
                    <div className="border p-4 rounded-md bg-gray-100/80">
                        <h3 className="text-lg font-semibold mb-2">Payment Details</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium">Transaction ID</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.transaction_id} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Payment Method</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.payment_method_id} disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Grand Total</label>
                                <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.total_amount} disabled />
                            </div>
                        </div>
                    </div>

                    {/* Organization Details Section */}
                    <div className="border p-4 rounded-md bg-gray-100/80">
                        <h3 className="text-lg font-semibold mb-2">Organization Details</h3>
                        {orderData.restaurant ? (
                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium">Restaurant Name</label>
                                    <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.name} disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Address</label>
                                    <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.address} disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Phone</label>
                                    <input type="text" className="`p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.phone} disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Email</label>
                                    <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.email} disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Type</label>
                                    <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.veg_non_veg} disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Landmark</label>
                                    <input type="text" className="p-2 text-black border border-gray-300 rounded-md" value={orderData.restaurant.landmark} disabled />
                                </div>

                            </div>
                        ) : (
                            <p>No restaurant details available.</p>
                        )}
                    </div>
                </div>
            ) : (
                <p className="text-red-500">No order details available.</p>
            )}

        </div>
    );
};

export default ViewOrderDetails;

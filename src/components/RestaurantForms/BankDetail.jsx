import React, { useState } from 'react';

const BankDetail = () => {
    const [data, setData] = useState([]);
    const [search, setSearch] = useState("");

    return (
        <>
            <div>
                <div className="w-full p-6 bg-white rounded-lg shadow-md">
                    <h1 className="text-left text-lg font-semibold mb-6"> Bank Details
                    </h1>


                    <form>
                        <div className=" mt-4 py-4">
                            <div>
                                <label
                                    htmlFor="directiontext"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Direction Instructions
                                </label>
                                <input
                                    type="text"
                                    id="directiontext"
                                    name="directiontext"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="minimum_order_amount"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Minimum Order Price
                                </label>
                                <input
                                    type="text"
                                    id="minimum_order_amount"
                                    name="minimum_order_amount"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="gst_percentage"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Gst Percentage
                                </label>
                                <input
                                    type="text"
                                    id="gst_percentage"
                                    name="gst_percentage"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>



                            <div>
                                <label
                                    htmlFor="igst_percentage"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Restaurant Charges
                                </label>
                                <input
                                    type="text"
                                    id="igst_percentage"
                                    name="igst_percentage"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>




                        </div>
                    </form>
                </div >
            </div >
        </>
    );
};

export default BankDetail;

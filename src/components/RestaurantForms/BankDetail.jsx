import React, { useState } from 'react';

const BankDetail = ({ formData }) => {
    console.log(formData, ' this is the bank detail data');
    const [data, setData] = useState([]);
    const [search, setSearch] = useState("");

    return (
        <>
            <div>
                <div className="w-full p-6 bg-white rounded-lg shadow-md">
                    <h1 className="text-left text-lg font-semibold mb-6"> Bank Details
                    </h1>


                    <form>
                        <div className="mt-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="directiontext"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Bank Account Holder Name
                                </label>
                                <input
                                    type="text"
                                    id="Account_holder"
                                    name="account_holder"
                                    value={formData?.name || ''}
                                    disabled
                                    className="mt-1 block w-full px-3 bg-gray-100 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="account_number"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Bank Account No
                                </label>
                                <input
                                    type="text"
                                    id="account_number"
                                    name="account_number"
                                    value={formData?.bankAccountNumber || ''}
                                    disabled
                                    className="mt-1 block w-full px-3 bg-gray-100 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="bankIfsc"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Bank IFSC Code
                                </label>
                                <input
                                    type="text"
                                    id="bankIfsc"
                                    name="bankIfsc"
                                    value={formData?.bankIfsc || ''}
                                    disabled
                                    className="mt-1 block w-full px-3 py-2 border bg-gray-100 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="bankName"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Bank Branch Name
                                </label>
                                <input
                                    type="text"
                                    id="bankName"
                                    value={formData?.bankName || ''}
                                    name="bankName" disabled
                                    className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import GstForm from './Forms/GstForm/GstForm';
import PanForm from './Forms/PanForm/PanForm';
import FssaiForm from './Forms/FssaiForm/FssaiForm';
import ProfileForm from './Forms/ProfileForm/ProfileForm';
import BankForm from './Forms/BankForm/BankForm';

const EditAllVendorRequest = () => {
    const [vendorData, setVendorData] = useState(null);
    const [formType, setFormType] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);

    const editId = queryParams.get('editId');
    const requestToUpdate = queryParams.get('requestToUpdate'); // e.g., "Gst", "Pan", etc.
    console.log("🚀 ~ EditAllVendorRequest ~ requestToUpdate:", requestToUpdate)

    useEffect(() => {
        if (requestToUpdate) {
            setFormType(requestToUpdate); // Set the form type based on request_to_update
        }
    }, [requestToUpdate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle form submission here based on formType
        // You can make an API call to update the vendor information
    };

    const renderForm = () => {
        switch (formType) {
            case 'Gst':
                return <GstForm vendorData={vendorData} />;
            case 'Pan':
                return <PanForm  vendorData={vendorData} />;
            case 'Fssai':
                return <FssaiForm vendorData={vendorData} />;
            case 'Profile':
                return <ProfileForm vendorData={vendorData} />;
            case 'Bank':
                return <BankForm vendorData={vendorData} />;
            default:
                return <div>Invalid request type</div>;
        }
    };

    return (
        <div className="edit-vendor-page">
            <h2>Edit Vendor</h2>
            <form onSubmit={handleSubmit}>
                {renderForm()}
                <button type="submit">Save</button>
            </form>
        </div>
    );
};

export default EditAllVendorRequest;

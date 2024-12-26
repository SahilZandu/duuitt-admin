import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import GstForm from './Forms/GstForm/GstForm';
import PanForm from './Forms/PanForm/PanForm';
import FssaiForm from './Forms/FssaiForm/FssaiForm';
import ProfileForm from './Forms/ProfileForm/ProfileForm';
import BankForm from './Forms/BankForm/BankForm';
import apiRequest from '../../../../../lib/utils/apiInstance';

const EditAllVendorRequest = () => {
    const [vendorData, setVendorData] = useState(null);
    const [formType, setFormType] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);

    const editId = queryParams.get('editId');
    const requestToUpdate = queryParams.get('requestToUpdate');

    useEffect(() => {
        handleRequestData();
        if (requestToUpdate) {
            setFormType(requestToUpdate);
        }
    }, [requestToUpdate]);

    const handleRequestData = async () => {
        try {
            const response = await apiRequest("POST", "/admin/requests/edit", { request_id: editId });
            setVendorData(response?.data?.data || []);
        } catch (error) {
            console.error(error);
        }
    };


    return (
        <div className="edit-vendor-page">

            {formType === 'gstn_detail' && (
                <GstForm vendorData={vendorData} requestID={editId} />
            )}
            {formType === 'pan_detail' && (
                <PanForm vendorData={vendorData} requestID={editId} />
            )}
            {formType === 'fssai_detail' && (
                <FssaiForm vendorData={vendorData} requestID={editId} />
            )}
            {formType === 'Profile Update' && (
                <ProfileForm vendorData={vendorData} requestID={editId} />
            )}
            {formType === 'bank_detail' && (
                <BankForm vendorData={vendorData} requestID={editId} />
            )}
            {!formType && <div>Invalid request type</div>}

        </div>
    );
};

export default EditAllVendorRequest;

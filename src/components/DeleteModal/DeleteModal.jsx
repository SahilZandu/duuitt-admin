import React from 'react';
import Button from '@/components/Button/Button';

const DeleteModal = ({ isOpen, onAfterOpen, onRequestClose, title, message, onDelete, actionLoading, buttonText }) => {
    const buttonLabel = buttonText || "Delete";

    if (!isOpen) return null; // Do not render anything if the modal is not open

    return (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center !z-99999">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-[400px] w-full">
                <div className="text-center">
                    <h4 className="text-black text-2xl font-medium mb-4">{title}</h4>
                    <p className="text-base text-[#828282]">{message}</p>
                </div>
                <div className="flex gap-5 justify-center mt-6">
                    <Button
                        onClick={onRequestClose}
                        className="bg-gray-500 text-white min-w-[120px] button-md"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onDelete}
                        disabled={actionLoading}
                        className="bg-red-500 text-white min-w-[120px] button-md"
                    >
                        {actionLoading ? `${buttonLabel}ing...` : buttonLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DeleteModal;

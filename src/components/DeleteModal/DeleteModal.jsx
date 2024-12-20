import React from 'react';
import Swal from 'sweetalert2';
import Button from '@/components/Button/Button';

const DeleteModal = ({
    isOpen,
    onRequestClose,
    title = "Delete Confirmation",
    message = "Are you sure you want to delete this item?",
    onDelete,
    actionLoading = false,
    buttonText = "Delete",
    id,
}) => {
    const handleSwalDelete = () => {
        Swal.fire({
            title: "Are you sure?",
            text: message,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: '#e53e3e',
            cancelButtonColor: '#a0aec0',
            confirmButtonText: buttonText,
        }).then((result) => {
            if (result.isConfirmed) {
                onDelete(id);
            } else if (result.isDismissed) {
                onRequestClose?.();
            }
        });
    };

    if (!isOpen) return null; // Do not render the modal if not open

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
                        className="button button-default min-w-[120px] button-md bg-gray-300 text-gray-700 hover:bg-gray-400"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSwalDelete}
                        disabled={actionLoading}
                        className="button button-dark min-w-[120px] button-md bg-red-500 text-white hover:bg-red-600"
                    >
                        {actionLoading ? `${buttonText}ing...` : buttonText}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DeleteModal;

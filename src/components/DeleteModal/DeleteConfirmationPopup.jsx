import React from 'react';
import Swal from 'sweetalert2';
import Button from '@/components/Button/Button';

const DeleteConfirmationPopup = ({
    isModal,
    isOpen,
    title = "Delete Confirmation",
    message = "Are you sure you want to delete this item?",
    onRequestClose,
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

    if (!isModal) {
        return <Button onClick={handleSwalDelete}>{buttonText}</Button>;
    }

    if (!isOpen) return null; // Do not render the modal if not open

    return (
        <div className="delete-modal-overlay">
            <div className="delete-modal-content">
                <div className="text-center">
                    <h4 className="delete-modal-title">{title}</h4>
                    <p className="delete-modal-message">{message}</p>
                </div>
                <div className="delete-modal-actions">
                    <Button
                        onClick={onRequestClose}
                        className="delete-modal-cancel-button"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => onDelete(id)}
                        disabled={actionLoading}
                        className="delete-modal-delete-button"
                    >
                        {actionLoading ? `${buttonText}ing...` : buttonText}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationPopup;

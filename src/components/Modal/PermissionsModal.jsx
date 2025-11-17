import { Dialog } from '@headlessui/react';
import { CheckCircle } from 'lucide-react'; // Optional icon library

const PermissionsModal = ({ isOpen, onClose, permissions }) => {
    const activePermissions = (permissions || []).filter(p => p.active);

    return (
        <Dialog open={isOpen} onClose={onClose} className="fixed z-[9999] inset-0 overflow-y-auto">
            <div className="flex items-start sm:items-center justify-center min-h-screen px-2 sm:px-4 py-4 sm:py-8 bg-black bg-opacity-30">
                <Dialog.Panel className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl w-full max-w-xl overflow-hidden my-4 sm:my-0 max-h-[95vh] sm:max-h-[90vh] flex flex-col">
                    <Dialog.Title className="text-lg sm:text-xl md:text-2xl font-bold mb-4 sm:mb-5 text-gray-800 flex-shrink-0">
                        🔐 Permissions
                    </Dialog.Title>

                    {activePermissions.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 max-h-[60vh] sm:max-h-80 overflow-y-auto pr-1 sm:pr-2 custom-scroll flex-1">
                            {activePermissions.map((perm) => (
                                <div
                                    key={perm.id}
                                    className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-2 sm:px-3 py-2 rounded-md sm:rounded-lg text-xs sm:text-sm shadow-sm"
                                >
                                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 flex-shrink-0" />
                                    <span className="break-words">{perm.name}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs sm:text-sm text-gray-500 flex-1">No active permissions</p>
                    )}

                    <div className="mt-4 sm:mt-6 flex justify-end flex-shrink-0">
                        <button
                            onClick={onClose}
                            className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-xs sm:text-sm w-full sm:w-auto"
                        >
                            Close
                        </button>
                    </div>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
};

export default PermissionsModal;

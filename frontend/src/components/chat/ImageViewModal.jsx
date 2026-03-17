import { FaTimes, FaDownload } from "react-icons/fa";

const ImageViewModal = ({ imageUrl, onClose }) => {
    if (!imageUrl) return null;

    const handleDownload = async (e) => {
        e.stopPropagation();
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            // Extract filename from URL or default to 'download'
            const filename = imageUrl.split('/').pop() || 'image';
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div className="relative max-w-full max-h-full flex flex-col items-center">

                {/* Image */}
                <img
                    src={imageUrl}
                    alt="Full screen"
                    className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking image
                />

                {/* Controls */}
                <div className="absolute top-4 right-4 flex space-x-4">
                    <button
                        onClick={handleDownload}
                        className="p-3 bg-gray-800 text-white rounded-full hover:bg-gray-700 transition-colors shadow-lg"
                        title="Download"
                    >
                        <FaDownload size={20} />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-3 bg-gray-800 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                        title="Close"
                    >
                        <FaTimes size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImageViewModal;

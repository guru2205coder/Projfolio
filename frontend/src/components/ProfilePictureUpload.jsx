import { useState, useRef } from 'react';
import { userService } from '../services/userService';
import { toast } from 'react-toastify';
import { FaCamera, FaUpload } from 'react-icons/fa';
import ImageCropper from './ImageCropper';

const ProfilePictureUpload = ({ userId, currentPicture, onUploadSuccess }) => {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(null);
    const [cropImage, setCropImage] = useState(null); // Image to be cropped
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            toast.error('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5000000) {
            toast.error('Image size should be less than 5MB');
            return;
        }

        // Create preview for cropper
        const reader = new FileReader();
        reader.onloadend = () => {
            setCropImage(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleUpload = async (fileBlob) => {
        setUploading(true);
        // Create a file from the blob
        const file = new File([fileBlob], "profile_picture.jpg", { type: "image/jpeg" });

        try {
            const response = await userService.updateProfilePicture(userId, file);
            toast.success(response.message || 'Profile picture updated successfully!');
            setCropImage(null); // Close cropper

            // Call the success callback to refresh profile
            if (onUploadSuccess) {
                onUploadSuccess(response.user);
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error.response?.data?.message || 'Failed to upload profile picture');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleCropComplete = (croppedBlob) => {
        handleUpload(croppedBlob);
    };

    const handleCropCancel = () => {
        setCropImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="absolute bottom-0 right-0 transform translate-x-1 translate-y-1">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
            />

            {/* Upload Button */}
            <button
                onClick={handleButtonClick}
                disabled={uploading}
                className="bg-primary text-white p-2.5 rounded-full shadow-lg hover:bg-primary-dark hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border-3 border-white flex items-center justify-center"
                title="Change profile picture"
                style={{ width: '36px', height: '36px' }}
            >
                {uploading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <FaCamera className="w-4 h-4" />
                )}
            </button>

            {/* Preview Indicator Overlay */}
            {preview && !uploading && (
                <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-lg p-4 shadow-xl">
                        <FaUpload className="text-primary text-3xl animate-pulse" />
                    </div>
                </div>
            )}
            {/* Crop Modal */}
            {cropImage && (
                <ImageCropper
                    image={cropImage}
                    aspect={1} // Square aspect ratio for profile pictures
                    cropShape="round"
                    onCropComplete={handleCropComplete}
                    onCancel={handleCropCancel}
                />
            )}
        </div>
    );
};

export default ProfilePictureUpload;

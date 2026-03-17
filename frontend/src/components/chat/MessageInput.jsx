import { useState, useRef } from "react";
import { BsSend, BsEmojiSmile } from "react-icons/bs";
import { BiImageAdd } from "react-icons/bi";
import api from "../../services/api";
import EmojiPicker from "emoji-picker-react";
import { toast } from "react-toastify";

const MessageInput = ({ sendMessage, loading }) => {
    const [message, setMessage] = useState("");
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!message) return;
        await sendMessage(message, 'text');
        setMessage("");
        setShowEmojiPicker(false);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check file size (50MB)
        if (file.size > 50 * 1024 * 1024) {
            toast.error("File size exceeds 50MB limit");
            return;
        }

        const formData = new FormData();
        formData.append("images", file);

        setUploading(true);
        try {
            const res = await api.post("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            // res.data is array of strings (urls)
            if (res.data && res.data.length > 0) {
                await sendMessage(res.data[0], 'image');
            }
        } catch (error) {
            console.error("Error uploading image", error);
            toast.error("Failed to upload image");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const onEmojiClick = (emojiObject) => {
        setMessage(prev => prev + emojiObject.emoji);
    };

    return (
        <div className='p-4 border-t border-border-primary w-full relative'>
            {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 z-50">
                    <EmojiPicker onEmojiClick={onEmojiClick} theme="dark" width={300} height={400} />
                </div>
            )}

            <form className='flex items-center gap-2' onSubmit={handleSubmit}>
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                />

                {/* Image Upload Button */}
                <button
                    type="button"
                    className="btn btn-circle btn-sm btn-ghost text-text-secondary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading || uploading}
                >
                    <BiImageAdd size={24} />
                </button>

                {/* Emoji Picker Toggle */}
                <button
                    type="button"
                    className="btn btn-circle btn-sm btn-ghost text-text-secondary"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    disabled={loading || uploading}
                >
                    <BsEmojiSmile size={22} />
                </button>

                <div className="relative w-full">
                    <input
                        type='text'
                        className='border border-border-primary text-sm rounded-lg block w-full p-2.5 bg-bg-tertiary text-text-primary focus:outline-none focus:border-accent'
                        placeholder='Send a message'
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        disabled={loading || uploading}
                        onFocus={() => setShowEmojiPicker(false)}
                    />
                    <button type='submit' className='absolute inset-y-0 end-0 flex items-center pe-3 text-accent' disabled={loading || uploading}>
                        {loading || uploading ? <span className='loading loading-spinner'></span> : <BsSend />}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default MessageInput;

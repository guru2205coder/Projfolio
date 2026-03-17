import { useEffect, useState } from "react";
import { useSocketContext } from "../../context/SocketContext";
import api from "../../services/api";

const Sidebar = ({ onSelectConversation, selectedConversation, conversations, loading }) => {
    const { onlineUsers } = useSocketContext();
    const [searchTerm, setSearchTerm] = useState("");

    const filteredConversations = conversations.filter((c) =>
        c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Helper to handle image URLs
    const getImageUrl = (url) => {
        if (!url) return "https://via.placeholder.com/150";
        if (url.startsWith("http")) return url;
        return `http://localhost:5000${url}`;
    };

    return (
        <div className={`border-r border-border-primary p-4 flex flex-col w-full md:w-1/3 lg:w-1/4 ${selectedConversation ? "hidden md:flex" : "flex"}`}>
            <input
                type="text"
                placeholder="Search users..."
                className="input input-bordered w-full mb-4 p-2 rounded bg-bg-primary text-text-primary border-border-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className='divider px-3'></div>

            <div className="flex-1 overflow-auto">
                {filteredConversations.map((conversation) => {
                    const isOnline = onlineUsers.includes(conversation._id);
                    const isSelected = selectedConversation?._id === conversation._id;
                    const hasUnread = conversation.unreadCount > 0;

                    return (
                        <div
                            key={conversation._id}
                            className={`flex gap-2 items-center hover:bg-bg-tertiary rounded p-2 py-3 cursor-pointer transition-colors
                                ${isSelected ? "bg-bg-tertiary" : ""}
                            `}
                            onClick={() => onSelectConversation(conversation)}
                        >
                            <div className={`avatar ${isOnline ? "online" : ""}`}>
                                <div className='w-10 rounded-full bg-gray-500 relative'>
                                    <img
                                        src={getImageUrl(conversation.profilePicture)}
                                        alt='user avatar'
                                        className="rounded-full w-10 h-10 object-cover"
                                    />
                                    {isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-bg-secondary"></span>}
                                </div>
                            </div>

                            <div className='flex flex-col flex-1'>
                                <div className='flex gap-3 justify-between items-center'>
                                    <p className={`text-text-primary ${hasUnread ? 'font-bold' : ''}`}>
                                        {conversation.firstName} {conversation.lastName}
                                    </p>
                                    {hasUnread && (
                                        <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                            {conversation.unreadCount}
                                        </span>
                                    )}
                                </div>
                                <p className={`text-xs ${hasUnread ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}>
                                    {isOnline ? "Online" : "Offline"}
                                </p>
                            </div>
                        </div>
                    );
                })}
                {!loading && filteredConversations.length === 0 && (
                    <div className="text-center text-text-secondary mt-4">
                        <p>No users found</p>
                    </div>
                )}
                {loading && <span className='loading loading-spinner mx-auto'>Loading...</span>}
            </div>
        </div>
    );
};

export default Sidebar;

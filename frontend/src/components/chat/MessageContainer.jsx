import { useEffect, useState, useRef } from "react";
import Message from "./Message";
import MessageInput from "./MessageInput";
import { TiMessages } from "react-icons/ti";
import api from "../../services/api";
import { useSocketContext } from "../../context/SocketContext";
import { FaArrowLeft } from "react-icons/fa";
import { toast } from "react-toastify";

const MessageContainer = ({ selectedConversation, setSelectedConversation, onMarkAsRead }) => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const lastMessageRef = useRef();
    const { socket } = useSocketContext();

    useEffect(() => {
        const getMessages = async () => {
            setLoading(true);
            try {
                if (selectedConversation?._id) {
                    const res = await api.get(`/messages/${selectedConversation._id}`);
                    setMessages(res.data);
                    // Mark messages as read
                    if (onMarkAsRead) {
                        onMarkAsRead(selectedConversation._id);
                    }
                }
            } catch (error) {
                console.error("Error fetching messages", error);
            } finally {
                setLoading(false);
            }
        };

        if (selectedConversation?._id) getMessages();
        else setMessages([]);
    }, [selectedConversation?._id]);

    // Listen for incoming messages
    useEffect(() => {
        if (!socket) return;

        socket.on("newMessage", (newMessage) => {
            if (selectedConversation && newMessage.sender === selectedConversation._id) {
                setMessages((prev) => [...prev, newMessage]);
            }
        });

        return () => socket.off("newMessage");
    }, [socket, selectedConversation]);

    useEffect(() => {
        setTimeout(() => {
            lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    }, [messages]);

    const handleSendMessage = async (content, type) => {
        if (!selectedConversation) return;
        try {
            const res = await api.post("/messages/send", {
                recipientId: selectedConversation._id,
                content,
                type
            });
            // Add sent message to list
            setMessages([...messages, res.data]);
        } catch (error) {
            console.error("Error sending message", error);
            toast.error("Failed to send message");
        }
    };

    return (
        <div className={`flex flex-col flex-1 w-full md:w-2/3 lg:w-3/4 ${!selectedConversation ? "hidden md:flex" : "flex"}`}>
            {!selectedConversation ? (
                <NoChatSelected />
            ) : (
                <>
                    {/* Header */}
                    <div className='bg-bg-tertiary px-4 py-2 mb-2 flex items-center'>
                        <button className="md:hidden mr-2 btn btn-sm btn-ghost text-text-primary" onClick={() => setSelectedConversation(null)}>
                            <FaArrowLeft />
                        </button>
                        <span className='label-text text-text-secondary'>To:</span>{" "}
                        <span className='text-text-primary font-bold ml-2'>{selectedConversation.firstName} {selectedConversation.lastName}</span>
                    </div>

                    <div className='flex-1 overflow-auto px-4'>
                        {!loading &&
                            messages.length > 0 &&
                            messages.map((message) => (
                                <div key={message._id} ref={lastMessageRef}>
                                    <Message message={message} />
                                </div>
                            ))}

                        {loading && [...Array(3)].map((_, idx) => <MessageSkeleton key={idx} />)}

                        {!loading && messages.length === 0 && (
                            <p className='text-center text-text-secondary mt-10'>Send a message to start the conversation</p>
                        )}
                    </div>

                    <MessageInput sendMessage={handleSendMessage} loading={loading} />
                </>
            )}
        </div>
    );
};

const NoChatSelected = () => {
    return (
        <div className='flex items-center justify-center w-full h-full'>
            <div className='px-4 text-center sm:text-lg md:text-xl text-text-primary font-semibold flex flex-col items-center gap-2'>
                <p>Welcome to Projfolio Chat</p>
                <p>Select a chat to start messaging</p>
                <TiMessages className='text-3xl md:text-6xl text-center' />
            </div>
        </div>
    );
};

const MessageSkeleton = () => {
    return (
        <div className="flex w-full mt-2 justify-start animate-pulse">
            <div className="flex flex-col w-1/2">
                <div className="h-10 bg-gray-300 rounded-xl mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
            </div>
        </div>
    );
};

export default MessageContainer;

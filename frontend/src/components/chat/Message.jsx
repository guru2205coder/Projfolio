import { useAuth } from "../../context/AuthContext";

import { format } from 'date-fns';
import { useState } from 'react';
import ImageViewModal from './ImageViewModal';

const Message = ({ message }) => {
    const { user } = useAuth();
    const [showImageModal, setShowImageModal] = useState(false);
    const fromMe = message.sender === user._id;
    const formattedTime = format(new Date(message.createdAt), 'HH:mm');
    const chatClassName = fromMe ? "justify-end" : "justify-start";
    const bubbleBgColor = fromMe ? "bg-primary text-white rounded-br-none" : "bg-bg-tertiary text-text-primary rounded-bl-none";

    // Simple link detection
    const renderContent = () => {
        if (message.type === 'image') {
            // Check if content is full URL or relative
            const imgSrc = message.content.startsWith('http') ? message.content : `http://localhost:5000${message.content}`;
            return (
                <>
                    <img
                        src={imgSrc}
                        alt="Sent image"
                        className="max-w-[200px] rounded-md cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setShowImageModal(true)}
                    />
                    {showImageModal && (
                        <ImageViewModal
                            imageUrl={imgSrc}
                            onClose={() => setShowImageModal(false)}
                        />
                    )}
                </>
            );
        }

        if (message.type === 'project' && message.project) {
            const project = message.project;
            const projectImg = project.media && project.media.length > 0 ?
                (project.media[0].url.startsWith('http') ? project.media[0].url : `http://localhost:5000${project.media[0].url}`)
                : 'https://via.placeholder.com/300x150?text=Project';

            return (
                <div className="w-64 bg-bg-card border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                    <div className="h-32 w-full overflow-hidden">
                        <img src={projectImg} alt={project.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3">
                        <h4 className="font-bold text-text-primary truncate">{project.title}</h4>
                        <div className="flex items-center gap-2 mt-2">
                            <a
                                href={`/project/${project._id || project}`}
                                className="text-xs text-primary hover:underline"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View Project
                            </a>
                        </div>
                    </div>
                </div>
            );
        }

        // Text with link detection
        const content = message.content;
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = content.split(urlRegex);

        return (
            <span>
                {parts.map((part, i) =>
                    part.match(urlRegex) ? (
                        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline text-blue-300 hover:text-blue-100 break-all">
                            {part}
                        </a>
                    ) : (
                        part
                    )
                )}
            </span>
        );
    };

    return (
        <div className={`flex w-full mt-2 ${chatClassName}`}>
            <div className="flex flex-col max-w-[70%]">
                <div className={`p-3 rounded-xl shadow-md ${bubbleBgColor}`}>
                    {renderContent()}
                </div>
                <div className={`text-xs text-text-muted mt-1 ${fromMe ? 'text-right' : 'text-left'}`}>{formattedTime}</div>
            </div>
        </div>
    );
};

export default Message;

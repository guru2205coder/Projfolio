import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema(
    {
        page: {
            type: String,
            required: true,
            unique: true, // e.g., 'about'
        },
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        content: {
            type: Object, // Flexible structure for different sections
            default: {},
        },
        lastUpdatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

const PageContent = mongoose.model('PageContent', pageContentSchema);

export default PageContent;

import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Project title is required'],
            trim: true,
            maxlength: [100, 'Title cannot exceed 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Project description is required'],
            maxlength: [2000, 'Description cannot exceed 2000 characters'],
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        techStack: [
            {
                type: String,
                trim: true,
            },
        ],
        projectType: {
            type: String,
            enum: ['website', 'mobile', 'desktop', 'library', 'api', 'other'],
            default: 'other',
        },
        liveUrl: {
            type: String,
            default: '',
        },
        githubRepo: {
            type: String,
            default: '',
        },
        media: [
            {
                type: {
                    type: String,
                    enum: ['image', 'video'],
                },
                url: String,
                caption: String,
            },
        ],
        isPublic: {
            type: Boolean,
            default: true,
        },
        contributionsNeeded: [
            {
                type: String,
                enum: ['code', 'design', 'testing', 'documentation', 'ideas', 'other'],
            },
        ],
        tags: [
            {
                type: String,
                lowercase: true,
                trim: true,
            },
        ],
        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        views: {
            type: Number,
            default: 0,
        },
        shares: {
            type: Number,
            default: 0,
        },
        isResponsive: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Index for search functionality
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });

const Project = mongoose.model('Project', projectSchema);

export default Project;

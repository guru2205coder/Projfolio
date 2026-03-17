import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        contributor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            enum: ['code', 'design', 'testing', 'documentation', 'ideas', 'resource', 'other'],
            required: true,
        },
        description: {
            type: String,
            required: [true, 'Contribution description is required'],
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
        },
        githubPR: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending',
        },
    },
    {
        timestamps: true,
    }
);

const Contribution = mongoose.model('Contribution', contributionSchema);

export default Contribution;

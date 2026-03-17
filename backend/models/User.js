import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'Please provide a first name'],
            maxlength: [50, 'First name cannot exceed 50 characters'],
        },
        lastName: {
            type: String,
            required: [true, 'Please provide a last name'],
            maxlength: [50, 'Last name cannot exceed 50 characters'],
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        username: {
            type: String,
            required: [true, 'Please provide a username'],
            unique: true,
        },
        googleId: {
            type: String,
            unique: true,
            sparse: true,
        },
        email: {
            type: String,
            required: [true, 'Please provide an email'],
            unique: true,
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email',
            ],
        },
        isOnboarded: {
            type: Boolean,
            default: false,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            select: false,
        },
        otpExpires: {
            type: Date,
            select: false,
        },
        resetPasswordOtp: {
            type: String,
            select: false,
        },
        resetPasswordOtpExpires: {
            type: Date,
            select: false,
        },
        password: {
            type: String,
            required: function () { return !this.googleId; },
            minlength: [8, 'Password must be at least 8 characters'],
            select: false,
            validate: {
                validator: function (password) {
                    // At least 1 uppercase letter
                    const hasUpperCase = /[A-Z]/.test(password);
                    // At least 1 lowercase letter
                    const hasLowerCase = /[a-z]/.test(password);
                    // At least 1 number
                    const hasNumber = /\d/.test(password);
                    // At least 1 special character
                    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

                    return hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
                },
                message: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character'
            }
        },
        profilePicture: {
            type: String,
            default: 'https://via.placeholder.com/150',
        },
        bio: {
            type: String,
            maxlength: [500, 'Bio cannot exceed 500 characters'],
            default: '',
        },
        location: {
            type: String,
            maxlength: [100, 'Location cannot exceed 100 characters'],
            default: '',
        },
        website: {
            type: String,
            default: '',
        },
        githubUsername: {
            type: String,
            default: '',
        },
        githubToken: {
            type: String,
            select: false,
        },
        followers: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        following: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        settings: {
            privacy: {
                profilePublic: {
                    type: Boolean,
                    default: true,
                },
                showEmail: {
                    type: Boolean,
                    default: false,
                },
            },
            notifications: {
                comments: {
                    type: Boolean,
                    default: true,
                },
                likes: {
                    type: Boolean,
                    default: true,
                },
                follows: {
                    type: Boolean,
                    default: true,
                },
                contributions: {
                    type: Boolean,
                    default: true,
                },
            },
        },
        isOnline: {
            type: Boolean,
            default: false,
        },
        lastSeen: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [step, setStep] = useState(1);
    const [otp, setOtp] = useState('');
    const { register, verifyEmail } = useAuth();
    const navigate = useNavigate();

    // Password validation checks
    const validatePassword = (password) => {
        return {
            minLength: password.length >= 8,
            hasUpperCase: /[A-Z]/.test(password),
            hasLowerCase: /[a-z]/.test(password),
            hasNumber: /\d/.test(password),
            hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
        };
    };

    const passwordChecks = validatePassword(formData.password);
    const isPasswordValid = Object.values(passwordChecks).every(check => check);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (step === 1) {
            // Validate password requirements
            if (!isPasswordValid) {
                toast.error('Please meet all password requirements');
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }

            try {
                await register({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                });
                toast.success('Verification email sent! Please check your inbox.');
                setStep(2);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Registration failed');
            }
        } else {
            // Verify OTP
            try {
                await verifyEmail({
                    email: formData.email,
                    otp,
                });
                toast.success('Account verified successfully!');
                navigate('/');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Verification failed');
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-bg-primary">
            <div className="w-full max-w-md p-8 bg-bg-card rounded-lg shadow-lg border border-border">
                <h2 className="text-3xl font-bold text-center mb-6 text-text-primary">
                    {step === 1 ? 'Create Account' : 'Verify Email'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {step === 1 ? (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">First Name</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 pr-10 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {formData.password && (
                                    <div className="mt-2 space-y-1 text-xs">
                                        <p className={passwordChecks.minLength ? "text-green-500" : "text-red-500"}>
                                            {passwordChecks.minLength ? "✓" : "✗"} Minimum 8 characters
                                        </p>
                                        <p className={passwordChecks.hasUpperCase ? "text-green-500" : "text-red-500"}>
                                            {passwordChecks.hasUpperCase ? "✓" : "✗"} At least 1 uppercase letter
                                        </p>
                                        <p className={passwordChecks.hasLowerCase ? "text-green-500" : "text-red-500"}>
                                            {passwordChecks.hasLowerCase ? "✓" : "✗"} At least 1 lowercase letter
                                        </p>
                                        <p className={passwordChecks.hasNumber ? "text-green-500" : "text-red-500"}>
                                            {passwordChecks.hasNumber ? "✓" : "✗"} At least 1 number
                                        </p>
                                        <p className={passwordChecks.hasSpecialChar ? "text-green-500" : "text-red-500"}>
                                            {passwordChecks.hasSpecialChar ? "✓" : "✗"} At least 1 special character
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Confirm Password</label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 pr-10 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
                                    >
                                        {showConfirmPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Enter Verification Code</label>
                            <p className="text-xs text-text-secondary mb-4">
                                We sent a verification code to {formData.email}
                            </p>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary text-center tracking-widest text-xl"
                                placeholder="000000"
                                maxLength="6"
                                required
                            />
                        </div>
                    )}
                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-md hover:bg-primary-dark transition-colors"
                    >
                        {step === 1 ? 'Sign Up' : 'Verify Email'}
                    </button>
                </form>
                <p className="mt-4 text-center text-text-secondary">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;

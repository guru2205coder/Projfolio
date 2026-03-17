import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';
import { FaGoogle, FaStar } from 'react-icons/fa';

const Login = () => {
    const [formData, setFormData] = useState({
        identifier: '',
        password: '',
    });
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                await googleLogin(tokenResponse.access_token);
                toast.success('Logged in with Google successfully!');
                const from = location.state?.from?.pathname || '/';
                navigate(from, { replace: true });
            } catch (error) {
                toast.error('Google login failed');
            }
        },
        onError: () => {
            toast.error('Google login failed');
        },
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(formData);
            toast.success('Logged in successfully!');
            const from = location.state?.from?.pathname || '/';
            navigate(from, { replace: true });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className='min-h-screen flex flex-col lg:flex-row relative overflow-hidden'>
            {/* Background Image */}
            <img
                src="/assets/login-bg.png"
                alt="Background"
                className='absolute top-0 left-0 -z-10 w-full h-full object-cover'
            />

            {/* Overlay for better readability */}
            <div className="absolute inset-0 bg-white/30 backdrop-blur-sm -z-10"></div>

            {/* Left Side: Branding */}
            <div className='w-full lg:w-[60%] flex flex-col items-center lg:items-end justify-center p-6 lg:pl-24 lg:pr-20 z-10'>
                <div className="bg-white/80 backdrop-blur-md p-10 py-20 rounded-3xl shadow-xl w-full max-w-2xl min-h-[600px] flex flex-col justify-center">
                    <h1 className='text-4xl font-bold text-primary mb-2'>Projfolio</h1>

                    <div className='flex items-center gap-4 my-10'>
                        {/* Group Users Image */}
                        <img src="/assets/group_users.png" alt="Group Users" className="h-14 object-contain" />
                        <div>
                            <div className='flex mb-1'>
                                {Array(4).fill(0).map((_, i) => (<FaStar key={i} className='size-5 text-amber-500' />))}
                            </div>
                            <p className="text-sm font-medium text-gray-600">Used by developers</p>
                        </div>
                    </div>

                    <h2 className='text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-950 to-indigo-800 mb-8 leading-tight'>
                        More than just Projects truly connect
                    </h2>
                    <p className='text-2xl text-indigo-900 font-medium'>
                        Connect with global community on Projfolio.
                    </p>
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className='w-full lg:w-[40%] flex items-center justify-center lg:justify-start p-6 lg:pr-24 lg:pl-20 z-10'>
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-gray-900">Welcome</h2>
                        <p className="mt-2 text-gray-600">Please sign in to your account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email or Username
                                </label>
                                <input
                                    type="text"
                                    name="identifier"
                                    value={formData.identifier}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    placeholder="Enter your password"
                                    required
                                />
                                <div className="flex justify-end mt-2">
                                    <Link
                                        to="/forgot-password"
                                        className="text-sm text-primary hover:text-primary-dark font-medium transition-colors"
                                    >
                                        Forgot Password?
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                        >
                            Sign In
                        </button>
                    </form>

                    <div className="mt-8">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-gray-500 rounded-full">
                                    Or continue with
                                </span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button
                                onClick={() => handleGoogleLogin()}
                                className="w-full flex justify-center items-center py-3.5 px-4 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200"
                            >
                                <FaGoogle className="mr-3 text-red-500 text-lg" />
                                Sign in with Google
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-gray-600">
                            Don't have an account?{' '}
                            <Link
                                to="/signup"
                                className="font-bold text-primary hover:text-primary-dark transition-colors"
                            >
                                Create an account
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;

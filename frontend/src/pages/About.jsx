import { useState, useEffect } from 'react';
import { FaGithub, FaLinkedin, FaTwitter, FaEnvelope, FaPaperPlane, FaCode } from 'react-icons/fa';
import api from '../services/api';

const About = () => {
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        message: ''
    });

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const res = await api.get('/admin/about'); // Public endpoint
                setContent(res.data);
            } catch (error) {
                console.error('Failed to fetch about content', error);
            } finally {
                setLoading(false);
            }
        };
        fetchContent();
    }, []);

    const handleChange = (e) => {
        setContactForm({ ...contactForm, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Placeholder for contact form submission logic
        console.log('Contact form submitted:', contactForm);
        alert('Thank you for your message! We will get back to you soon.');
        setContactForm({ name: '', email: '', message: '' });
    };

    if (loading) {
        return <div className="flex justify-center items-center min-h-[calc(100vh-64px)]"><div className="spinner"></div></div>;
    }

    if (!content) return null;

    const { title, description, content: { purpose, developer, contactInfo } } = content;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-bg-primary">
            {/* Hero Section */}
            <section className="py-20 bg-bg-card border-b border-border">
                <div className="container mx-auto px-4 max-w-4xl text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-primary mb-6">{title}</h1>
                    <p className="text-xl text-text-secondary leading-relaxed">
                        {description}
                    </p>
                </div>
            </section>

            {/* Purpose & Description */}
            <section className="py-16">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl font-bold text-text-primary mb-6">Our Purpose</h2>
                            <p className="text-text-secondary mb-4 text-lg whitespace-pre-wrap">
                                {purpose}
                            </p>
                        </div>
                        <div className="bg-bg-card p-8 rounded-2xl border border-border shadow-sm">
                            <h3 className="text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
                                <FaCode className="text-primary" /> What we offer
                            </h3>
                            <ul className="space-y-3 text-text-secondary">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></span>
                                    <span>Detailed project showcases with media support</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></span>
                                    <span>Community interaction through likes and comments</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></span>
                                    <span>Seamless GitHub integration</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></span>
                                    <span>Professional profile pages</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Developer Section */}
            <section className="py-16 bg-bg-secondary/30">
                <div className="container mx-auto px-4 max-w-6xl text-center">
                    <h2 className="text-3xl font-bold text-text-primary mb-12">Meet the Team</h2>

                    <div className="flex flex-wrap justify-center gap-8">
                        {(content.content?.developers || [content.content?.developer]).filter(Boolean).map((dev, index) => (
                            <div key={index} className="bg-bg-card p-8 rounded-3xl border border-border shadow-xl flex flex-col items-center w-full max-w-sm hover:shadow-2xl transition-shadow">
                                <div className="w-32 h-32 rounded-2xl bg-primary/10 mb-6 overflow-hidden flex items-center justify-center">
                                    {dev.image ? (
                                        <img src={dev.image} alt={dev.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <FaCode className="text-5xl text-primary" />
                                    )}
                                </div>
                                <h3 className="text-2xl font-bold text-text-primary mb-2">{dev.name}</h3>
                                <p className="text-primary font-medium mb-4">{dev.role}</p>
                                <p className="text-text-secondary mb-6 text-sm">
                                    {dev.bio}
                                </p>
                                <div className="flex justify-center gap-6 mt-auto">
                                    {dev.social?.github && (
                                        <a href={dev.social.github} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-primary transition-colors text-2xl">
                                            <FaGithub />
                                        </a>
                                    )}
                                    {dev.social?.linkedin && (
                                        <a href={dev.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-blue-600 transition-colors text-2xl">
                                            <FaLinkedin />
                                        </a>
                                    )}
                                    {dev.social?.email && (
                                        <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${dev.social.email}`} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-red-500 transition-colors text-2xl">
                                            <FaEnvelope />
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form */}
            <section className="py-20">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-text-primary mb-4">Get in Touch</h2>
                        <p className="text-text-secondary">Have questions or suggestions? We'd love to hear from you.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="bg-bg-card p-8 rounded-2xl border border-border shadow-sm">
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-2">Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={contactForm.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                    placeholder="Your Name"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-2">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={contactForm.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-text-primary mb-2">Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={contactForm.message}
                                    onChange={handleChange}
                                    rows="5"
                                    className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                                    placeholder="How can we help you?"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-colors flex items-center justify-center gap-2"
                            >
                                <FaPaperPlane /> Send Message
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    );
};

export default About;

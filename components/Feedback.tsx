import React, { useState } from 'react';
import { ArrowLeftIcon } from './Icons';

const Feedback: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !message.trim()) {
            setError('Please fill out all fields.');
            return;
        }
        setError('');

        // IMPORTANT: Replace this with your actual email address.
        const recipientEmail = "prokidsac23@gmail.com";
        
        const subject = encodeURIComponent("New Feedback from Pro Kids AC App");
        const body = encodeURIComponent(
            `Name: ${name}\n` +
            `Email: ${email}\n\n` +
            `Message:\n${message}`
        );

        // Construct the mailto link
        const mailtoLink = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

        // Open the user's email client
        window.location.href = mailtoLink;
    };

    return (
        <div className="animate-fade-in">
            <header className="flex items-center mb-6 relative">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <ArrowLeftIcon className="h-6 w-6" />
                </button>
                <h1 className="text-xl font-bold mx-auto">Submit Feedback</h1>
                <div className="w-10"></div> {/* Spacer */}
            </header>
            <main>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-white/70 mb-2">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-[#2C2C4E] border border-transparent rounded-lg py-2.5 px-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Your Name"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="email" className="block text-sm font-medium text-white/70 mb-2">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#2C2C4E] border border-transparent rounded-lg py-2.5 px-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="message" className="block text-sm font-medium text-white/70 mb-2">Message</label>
                        <textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={5}
                            className="w-full bg-[#2C2C4E] border border-transparent rounded-lg py-2.5 px-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Share your thoughts, suggestions, or issues..."
                            required
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    
                    <p className="text-xs text-white/50 text-center !mt-2">
                        Submitting will open your default email application.
                    </p>
                    
                    <button
                        type="submit"
                        className="w-full bg-orange-500 text-white font-semibold py-3 rounded-lg transition-colors hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1A1A2E] focus:ring-orange-500"
                    >
                        Submit Feedback
                    </button>
                </form>
            </main>
        </div>
    );
};

export default Feedback;
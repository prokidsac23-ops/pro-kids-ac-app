import React, { useState, useEffect } from 'react';
import { LockIcon } from './Icons';

interface PasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (password: string) => void;
    error: string;
}

const PasswordModal: React.FC<PasswordModalProps> = ({ isOpen, onClose, onSubmit, error }) => {
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (isOpen) {
            setPassword(''); // Reset password field when modal opens
        }
    }, [isOpen]);
    
    if (!isOpen) {
        return null;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(password);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-modal-title"
        >
            <div 
                className="bg-[#2C2C4E] rounded-2xl p-6 w-full max-w-sm mx-4"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <h2 id="password-modal-title" className="text-xl font-bold text-center mb-4">Admin Access</h2>
                <p className="text-sm text-white/70 text-center mb-6">Enter the password to enable Admin Mode.</p>
                <form onSubmit={handleSubmit}>
                    <div className="relative mb-4">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <LockIcon className="h-5 w-5 text-white/50" />
                        </span>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#1A1A2E] border border-transparent rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full bg-gray-600/50 text-white/80 font-semibold py-2.5 rounded-lg transition-colors hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-full bg-orange-500 text-white font-semibold py-2.5 rounded-lg transition-colors hover:bg-orange-600"
                        >
                            Confirm
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PasswordModal;
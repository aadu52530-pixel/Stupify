
import React, { useState } from 'react';
import Spinner from './Spinner';

interface CreditModalProps {
    onClose: () => void;
    onGetCredits: () => void;
}

const CreditModal: React.FC<CreditModalProps> = ({ onClose, onGetCredits }) => {
    const [isWatchingAds, setIsWatchingAds] = useState(false);

    const handleWatchAds = () => {
        setIsWatchingAds(true);
        setTimeout(() => {
            onGetCredits();
            setIsWatchingAds(false);
            onClose();
        }, 3000); // Simulate watching ads for 3 seconds
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full border border-orange-500">
                <h2 className="text-2xl font-bold text-orange-400 mb-4">Out of Credits!</h2>
                <p className="text-gray-300 mb-6">
                    You need more credits to continue editing. You can get 30 more credits by watching 5 simulated ads.
                </p>
                <div className="flex justify-end space-x-4">
                    <button
                        onClick={onClose}
                        disabled={isWatchingAds}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleWatchAds}
                        disabled={isWatchingAds}
                        className="px-6 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white font-semibold rounded-md hover:opacity-90 transition flex items-center justify-center disabled:opacity-50"
                    >
                        {isWatchingAds ? <Spinner /> : 'Watch Ads (Get 30 Credits)'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreditModal;

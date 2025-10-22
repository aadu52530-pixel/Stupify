
import React, { useState } from 'react';
import Header from './components/Header';
import ImageWorkspace from './components/ImageWorkspace';
import CreditModal from './components/CreditModal';
import { useCredits } from './hooks/useCredits';

const App: React.FC = () => {
    const { credits, spendCredits, addCredits, EDIT_COST } = useCredits();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleGetMoreCredits = () => {
        addCredits(30);
    };

    return (
        <div className="min-h-screen bg-gray-900 font-sans">
            <Header credits={credits} />
            <main>
                <ImageWorkspace
                    credits={credits}
                    spendCredits={spendCredits}
                    onOutOfCredits={() => setIsModalOpen(true)}
                    editCost={EDIT_COST}
                />
            </main>
            {isModalOpen && (
                <CreditModal
                    onClose={() => setIsModalOpen(false)}
                    onGetCredits={handleGetMoreCredits}
                />
            )}
            <footer className="text-center p-4 text-gray-500 mt-8">
                <p>&copy; {new Date().getFullYear()} Stupify. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default App;

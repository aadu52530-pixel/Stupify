
import React from 'react';

interface HeaderProps {
    credits: number;
}

const Header: React.FC<HeaderProps> = ({ credits }) => {
    return (
        <header className="bg-gradient-to-r from-red-600 to-orange-500 p-4 shadow-lg sticky top-0 z-10">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-wider text-white">Stupify</h1>
                <div className="bg-white text-orange-600 font-bold py-2 px-4 rounded-full shadow-md">
                    Credits: {credits}
                </div>
            </div>
        </header>
    );
};

export default Header;

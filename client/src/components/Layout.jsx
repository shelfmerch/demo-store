import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
                {children}
            </main>
            <footer className="bg-store-card mt-auto py-6 border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-store-secondary">
                    &copy; {new Date().getFullYear()} Printify API Demo Store. Proof of Concept.
                </div>
            </footer>
        </div>
    );
};

export default Layout;

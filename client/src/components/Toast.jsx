import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
    if (!message) return null;

    return (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center p-4 mb-4 text-sm rounded-lg shadow-lg fade-in ${type === 'success' ? 'text-green-800 bg-green-50' : 'text-red-800 bg-red-50'
            }`} role="alert">
            {type === 'success' ? <CheckCircle className="flex-shrink-0 inline w-5 h-5 mr-3" /> : <XCircle className="flex-shrink-0 inline w-5 h-5 mr-3" />}
            <span className="sr-only">Info</span>
            <div>
                <span className="font-medium">{message}</span>
            </div>
            <button type="button" onClick={onClose} className="ml-auto -mx-1.5 -my-1.5 bg-transparent text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex h-8 w-8" aria-label="Close">
                <span className="sr-only">Close</span>
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
            </button>
        </div>
    );
};

export default Toast;

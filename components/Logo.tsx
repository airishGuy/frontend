import { Link } from 'react-router-dom';
import React from 'react';
import emelLogo from "../public/logo.jpeg";

export const Logo: React.FC = () => {
    return (
        <Link to="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center">
                <img src={emelLogo} alt='emel logo' className='w-14 h-14 object-contain' />
            </div>
            <span className="text-black text-2xl font-bold">SparkMint</span>
        </Link>
    );
};

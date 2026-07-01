import { useState } from 'react';
import { Menu, X, Plus } from 'lucide-react';
import { Logo } from './Logo';
import { Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';


const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="fixed top-0 left-0 w-full bg-[#f0f0f0] text-black z-50 border-b border-gray-200">
        <div className="max-w-6xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">

                <div className='flex items-center space-x-2 md:space-x-8'>

                    {/* Menu Icon */}
                    <button
                    onClick={() => {setIsMenuOpen(!isMenuOpen);console.log("active")}}
                    className="text-black md:hidden"
                    >
                    {isMenuOpen ? (
                        <X className="w-5 h-5" />
                    ) : (
                        <Menu className="w-5 h-5" />
                    )}
                    </button>
                    
                    {/* Logo */}
                    <Logo />

                    {/* Desktop Nav Items */}
                    <nav className="hidden md:flex items-center space-x-6">
                        
                        <Link
                            to="/profile"
                            className="text-gray-600 hover:text-black font-semibold text-sm transition-colors duration-200 text-[18px]"
                        >
                            Profile
                        </Link>
                        <Link
                            to="/activity"
                            className="text-gray-600 hover:text-black font-semibold text-sm transition-colors duration-200 text-[18px]"
                        >
                            Activity
                        </Link>

                        <Link
                            to="/create"
                            className="flex items-center gap-3 justify-center text-gray-600 font-semibold text-sm transition-colors duration-200 text-[18px] bg-black text-white rounded-full px-3 py-2"
                        >
                            <Plus className="w-5 h-5" />
                            Create Collection
                        </Link>
                    </nav>
                
                </div>
                

                {/* Connect Button */}
                <ConnectButton showBalance={true} />
            </div>
            

            {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 top-16 bg-[#f0f0f0] backdrop-blur-sm md:hidden">
          <nav className="max-w-6xl mx-auto px-4 py-6 space-y-2">

            {/* Profile */}
            <Link
              to="/profile"
              onClick={() => setIsMenuOpen(false)}
              className="w-full flex items-center gap-3 px-4 py-3 bg-[#f0f0f0] hover:from-gray-100 hover:to-gray-400 text-black font-semibold transition-all duration-200 border-b border-zinc-800/30"
            >
              Profile
            </Link>

            {/* Activity */}
            <Link
              to="/activity"
              onClick={() => setIsMenuOpen(false)}
              className="w-full flex items-center gap-3 px-4 py-3 bg-[#f0f0f0] hover:from-gray-100 hover:to-gray-400 text-black font-semibold transition-all duration-200 border-b border-zinc-800/30"
            >
              Activity
            </Link>

            {/* Create Collection */}
            <Link
             to="/create"
             onClick={() => setIsMenuOpen(false)}
             className="w-full flex items-center gap-3 px-4 py-3 bg-[#f0f0f0] hover:from-gray-100 hover:to-gray-400 text-black font-semibold transition-all duration-200 border-b border-zinc-800/30 bg-black text-white rounded-full px-6 py-2">
              <Plus className="w-5 h-5" />
              Create Collection
            </Link>

          </nav>
        </div>
      )}

      </div>           
        
        
    </div>




  )
}

export default Header;













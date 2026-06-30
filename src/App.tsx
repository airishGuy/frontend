import '@rainbow-me/rainbowkit/styles.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Providers from '@/providers/Providers';
import { Toaster } from 'sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

import Home from './pages/Home';
import Create from './pages/Create';
import Activity from './pages/Activity';
import Profile from './pages/Profile';
import Collection from './pages/Collection';

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative text-white antialiased">
        <Providers>
          <Header />
          <div className="min-h-screen max-w-6xl mx-auto space-y-8 px-5 py-14 lg:px-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/create" element={<Create />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/collection/:id" element={<Collection />} />
            </Routes>
          </div>
          <Footer />
          <Toaster />
        </Providers>
      </div>
    </BrowserRouter>
  );
}

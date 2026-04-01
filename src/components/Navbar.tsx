import { Search, ShoppingBag, User, Menu, X, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DISCORD_URL } from '../constants';
import { auth, googleProvider, signInWithPopup, signOut } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Erro ao fazer login:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingBag className="text-white w-5 h-5" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">Devesto's Free Games</span>
          </div>

          <div className="hidden md:block flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar jogos e apps..."
                className="w-full bg-white/10 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-300 hover:text-white text-sm font-medium transition-colors">
              <MessageSquare className="w-4 h-4" />
              Discord
            </a>
            <a href="#" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">Loja</a>
            
            {user ? (
              <div className="flex items-center gap-4">
                <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-white/10" />
                <button onClick={handleLogout} className="text-gray-300 hover:text-white text-sm font-medium">Sair</button>
              </div>
            ) : (
              <button onClick={handleLogin} className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-full text-sm font-medium transition-all">
                Entrar
              </button>
            )}
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400 hover:text-white">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-300 hover:text-white text-base font-medium">
                <MessageSquare className="w-5 h-5" />
                Discord
              </a>
              <a href="#" className="block text-gray-300 hover:text-white text-base font-medium">Loja</a>
              {user ? (
                <button onClick={handleLogout} className="w-full text-left text-gray-300 hover:text-white text-base font-medium">Sair</button>
              ) : (
                <button onClick={handleLogin} className="w-full text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-base font-medium">
                  Entrar
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}


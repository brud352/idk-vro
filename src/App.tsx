import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import GameCard from './components/GameCard';
import CategoryFilter from './components/CategoryFilter';
import GameForm from './components/GameForm';
import { Game, CATEGORIES, DISCORD_URL, WHITELISTED_EMAIL } from './constants';
import { db, collection, onSnapshot, query, orderBy, auth } from './firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Plus, MessageSquare, LayoutGrid } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [games, setGames] = useState<Game[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isWhitelisted = useMemo(() => {
    return user?.email === WHITELISTED_EMAIL;
  }, [user]);

  const handleEdit = (game: Game) => {
    setEditingGame(game);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingGame(null);
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => setUser(u));
    
    const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
    const unsubscribeGames = onSnapshot(q, (snapshot) => {
      const gamesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Game[];
      setGames(gamesData);
      setLoading(false);
    }, (error) => {
      console.error("Erro ao buscar jogos:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeGames();
    };
  }, []);

  const filteredGames = useMemo(() => {
    if (activeCategory === 'Todos') return games;
    return games.filter(game => game.categories?.includes(activeCategory));
  }, [activeCategory, games]);

  const featuredGame = useMemo(() => games[0], [games]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-blue-500/30">
      <Navbar />
      
      <main className="pt-16">
        {/* Hero Section */}
        <div className="relative h-[50vh] w-full overflow-hidden flex items-center justify-center">
          {featuredGame ? (
            <div className="absolute inset-0">
              <img
                src={featuredGame.imageUrl}
                alt={featuredGame.name}
                className="w-full h-full object-cover opacity-40 blur-sm"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-zinc-950" />
          )}
          
          <div className="relative z-10 text-center px-4">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-black mb-4 tracking-tighter"
            >
              Devesto's Free Games
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-400 max-w-2xl mx-auto"
            >
              Sua biblioteca pessoal de jogos e aplicativos gratuitos.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-8 flex flex-wrap justify-center gap-4"
            >
              <a 
                href={DISCORD_URL} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105"
              >
                <MessageSquare className="fill-current" />
                Entrar no Discord
              </a>
              {isWhitelisted && (
                <button 
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 bg-white text-black hover:bg-blue-500 hover:text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105"
                >
                  <Plus />
                  Postar Jogo
                </button>
              )}
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10 pb-20">
          <div className="bg-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-2">
                  <LayoutGrid className="text-blue-500 w-6 h-6" />
                  Catálogo
                </h2>
                <p className="text-gray-400 text-sm">Explore meus jogos e aplicativos gratuitos.</p>
              </div>
              <CategoryFilter 
                activeCategory={activeCategory} 
                onCategoryChange={setActiveCategory} 
              />
            </div>

            {loading ? (
              <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-400">Carregando catálogo...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredGames.map((game) => (
                    <motion.div
                      key={game.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                    >
                      <GameCard game={game} onEdit={handleEdit} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {!loading && filteredGames.length === 0 && (
              <div className="py-20 text-center">
                <Sparkles className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                <p className="text-gray-500 text-lg italic">Nenhum item encontrado. Seja o primeiro a postar!</p>
                {isWhitelisted && (
                  <button 
                    onClick={() => setShowForm(true)}
                    className="mt-4 text-blue-500 hover:underline font-medium"
                  >
                    Clique aqui para postar um jogo
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showForm && (
          <GameForm 
            onClose={closeForm} 
            onSuccess={() => {}} 
            editGame={editingGame}
          />
        )}
      </AnimatePresence>

      <footer className="bg-zinc-950 border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">D</span>
            </div>
            <span className="text-white font-bold text-lg">Devesto's Free Games</span>
          </div>
          <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">
            Uma plataforma aberta para compartilhar criatividade e diversão de forma gratuita.
          </p>
          <div className="flex justify-center gap-8 text-sm text-gray-500 mb-8">
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
          </div>
          <p className="text-gray-600 text-xs">
            © 2026 Devesto's Free Games. Desenvolvido para a comunidade.
          </p>
        </div>
      </footer>
    </div>
  );
}



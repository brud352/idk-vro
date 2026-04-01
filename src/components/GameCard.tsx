import React from 'react';
import { Star, Download, Trash2, AlertTriangle, Edit2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Game, WHITELISTED_EMAIL } from '../constants';
import { auth, db, deleteDoc, doc } from '../firebase';

interface GameCardProps {
  game: Game;
  onDelete?: () => void;
  onEdit?: (game: Game) => void;
}

export default function GameCard({ game, onDelete, onEdit }: GameCardProps) {
  const isWhitelisted = auth.currentUser?.email === WHITELISTED_EMAIL;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Tem certeza que deseja excluir este jogo?')) return;
    try {
      await deleteDoc(doc(db, 'games', game.id));
      onDelete?.();
    } catch (error) {
      console.error("Erro ao excluir jogo:", error);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative bg-zinc-900 rounded-xl overflow-hidden border border-white/5 hover:border-blue-500/50 transition-all duration-300"
    >
      <div className="aspect-[16/9] overflow-hidden relative">
        <img
          src={game.imageUrl}
          alt={game.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-blue-400 uppercase tracking-wider border border-blue-500/20">
          {game.price}
        </div>
        
        {isWhitelisted && (
          <div className="absolute top-2 left-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit?.(game); }}
              className="bg-blue-600/80 hover:bg-blue-600 p-1.5 rounded-lg text-white"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button 
              onClick={handleDelete}
              className="bg-red-600/80 hover:bg-red-600 p-1.5 rounded-lg text-white"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-white font-semibold text-sm line-clamp-1 group-hover:text-blue-400 transition-colors">
            {game.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            <span className="text-xs text-gray-400 font-medium">{game.rating}/10</span>
          </div>
        </div>

        <p className="text-gray-400 text-xs line-clamp-2 mb-4 h-8">
          {game.description}
        </p>

        {game.notice && (
          <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/20 p-2 rounded-lg mb-4">
            <AlertTriangle className="w-3 h-3 text-yellow-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-yellow-200/80 leading-tight italic">
              {game.notice}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-wrap gap-1 max-w-[60%]">
            {game.categories?.map(cat => (
              <span key={cat} className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest bg-white/5 px-1.5 py-0.5 rounded">
                {cat}
              </span>
            ))}
          </div>
          <a 
            href={game.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-white/5 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar
          </a>
        </div>
      </div>
    </motion.div>
  );
}


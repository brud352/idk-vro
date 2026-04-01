import React, { useState, useEffect } from 'react';
import { X, Upload, Link as LinkIcon, Type, FileText, Star, AlertTriangle, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES, Game } from '../constants';
import { auth, db, collection, addDoc, doc, updateDoc } from '../firebase';
import { serverTimestamp } from 'firebase/firestore';

interface GameFormProps {
  onClose: () => void;
  onSuccess: () => void;
  editGame?: Game | null;
}

export default function GameForm({ onClose, onSuccess, editGame }: GameFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    downloadUrl: '',
    categories: [] as string[],
    price: 'Grátis',
    notice: '',
    rating: 10
  });

  useEffect(() => {
    if (editGame) {
      setFormData({
        name: editGame.name,
        description: editGame.description,
        imageUrl: editGame.imageUrl,
        downloadUrl: editGame.downloadUrl,
        categories: editGame.categories || [],
        price: editGame.price || 'Grátis',
        notice: editGame.notice || '',
        rating: editGame.rating
      });
    }
  }, [editGame]);

  const toggleCategory = (category: string) => {
    setFormData(prev => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return alert('Você precisa estar logado para postar um jogo.');
    if (formData.categories.length === 0) return alert('Selecione pelo menos uma categoria.');
    
    setLoading(true);
    try {
      if (editGame) {
        await updateDoc(doc(db, 'games', editGame.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'games'), {
          ...formData,
          authorUid: auth.currentUser.uid,
          createdAt: serverTimestamp()
        });
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar jogo:", error);
      alert('Erro ao salvar jogo. Verifique as regras de segurança.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 z-10 bg-zinc-900 p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            {editGame ? <Save className="text-blue-500 w-5 h-5" /> : <Upload className="text-blue-500 w-5 h-5" />}
            {editGame ? 'Editar Jogo/App' : 'Postar Novo Jogo/App'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
              <Type className="w-3 h-3" /> Nome
            </label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Meu Jogo Incrível"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
              <FileText className="w-3 h-3" /> Descrição
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Descreva seu jogo..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
              <AlertTriangle className="w-3 h-3 text-yellow-500" /> Aviso / Observação (Opcional)
            </label>
            <textarea
              rows={2}
              value={formData.notice}
              onChange={e => setFormData({...formData, notice: e.target.value})}
              placeholder="Ex: Senha do arquivo: 123 | O nome do arquivo está diferente..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500/50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                <LinkIcon className="w-3 h-3" /> URL da Imagem
              </label>
              <input
                required
                type="url"
                value={formData.imageUrl}
                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                <LinkIcon className="w-3 h-3" /> URL de Download
              </label>
              <input
                required
                type="url"
                value={formData.downloadUrl}
                onChange={e => setFormData({...formData, downloadUrl: e.target.value})}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">Preço</label>
              <input
                required
                type="text"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                placeholder="Ex: Grátis ou R$ 19,90"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                <Star className="w-3 h-3" /> Avaliação (0-10)
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={formData.rating}
                onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase">Categorias (Selecione uma ou mais)</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.filter(c => c !== 'Todos').map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    formData.categories.includes(c)
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {formData.categories.length === 0 && (
              <p className="text-[10px] text-red-500">Selecione pelo menos uma categoria.</p>
            )}
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Publicar Jogo'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

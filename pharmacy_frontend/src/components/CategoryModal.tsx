import React, { useState } from 'react';
import { X, FolderPlus, Loader2 } from 'lucide-react';
import { categoryApi, type Category } from '../services/api';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newCategory: Category) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Le nom de la catégorie est obligatoire.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const newCat = await categoryApi.create({
        name: name.trim(),
        description: description.trim(),
      });
      onSuccess(newCat);
      setName('');
      setDescription('');
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        "Une erreur est survenue lors de la création de la catégorie. Assurez-vous que le nom est unique."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
              <FolderPlus className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Ajouter une Catégorie</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-100">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="catName" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nom de la catégorie *
            </label>
            <input
              type="text"
              id="catName"
              placeholder="ex: Antibiotiques, Analgésiques..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="catDesc" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </label>
            <textarea
              id="catDesc"
              rows={3}
              placeholder="Description optionnelle de la catégorie de médicaments..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all resize-none"
              disabled={loading}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Création...
                </>
              ) : (
                'Créer la catégorie'
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

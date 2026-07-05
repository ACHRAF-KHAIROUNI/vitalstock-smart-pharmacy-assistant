import React, { useState } from 'react';
import { 
  Pill, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Image as ImageIcon,
  FolderPlus,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { type Product, type Category, IMAGE_BASE_URL } from '../services/api';

interface CatalogViewProps {
  products: Product[];
  categories: Category[];
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
  onAddCategory: () => void;
  onDeleteCategory: (id: number) => void;
  confirmDeleteCategoryId: number | null;
  setConfirmDeleteCategoryId: (id: number | null) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  categories,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
  confirmDeleteCategoryId,
  setConfirmDeleteCategoryId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<number | null>(null);

  // Filter products catalog
  const getFilteredProducts = () => {
    let list = products;

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category?.id === Number(selectedCategory));
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    return list;
  };

  const filteredProducts = getFilteredProducts();

  // Count products in each category for usage checks
  const getProductCountForCategory = (catId?: number) => {
    if (!catId) return 0;
    return products.filter((p) => p.category?.id === catId).length;
  };

  return (
    <div className="space-y-6 animate-fadeIn duration-250">
      
      {/* Header Controls */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Gestion Catalogue</h2>
          <p className="text-xs text-slate-400 font-medium">Créez et configurez vos médicaments, tarifs, classifications et fiches photos.</p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onAddCategory}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" />
            <span>Ajouter Catégorie</span>
          </button>
          
          <button
            onClick={onAddProduct}
            className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Ajouter Médicament</span>
          </button>
        </div>
      </header>

      {/* Main Workspace (Grid layout splitting products catalog and categories log) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Section: Products Catalog List (Spans 8 columns) */}
        <section className="xl:col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Pill className="h-4.5 w-4.5 text-teal-600" />
              Répertoire des Médicaments
            </h3>
            <span className="text-[10px] font-bold text-slate-450 uppercase">
              {filteredProducts.length} fiches médicaments
            </span>
          </div>

          {/* Search and category filters */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher nom, code-barres..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </div>
            </div>

            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all cursor-pointer"
              >
                <option value="all">Toutes Catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Products grid / list */}
          <div className="overflow-x-auto border border-slate-50 rounded-xl">
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <AlertTriangle className="h-8 w-8 text-slate-350 mx-auto mb-2" />
                <p className="font-semibold text-slate-600 text-xs">Aucun médicament enregistré</p>
                <p className="text-[10px] text-slate-405 mt-0.5">Enregistrez un nouveau médicament via le bouton en haut.</p>
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-xs text-slate-500">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-450 border-b border-slate-100">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-center">Photo</th>
                    <th scope="col" className="px-4 py-3">Nom</th>
                    <th scope="col" className="px-4 py-3">Code-barres</th>
                    <th scope="col" className="px-4 py-3">Catégorie</th>
                    <th scope="col" className="px-4 py-3 text-right">Prix (DH)</th>
                    <th scope="col" className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      {/* Product Image */}
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        {prod.imageUrl ? (
                          <img 
                            src={`${IMAGE_BASE_URL}${prod.imageUrl}`} 
                            alt={prod.name} 
                            className="h-8 w-8 rounded-lg object-contain border border-slate-100 mx-auto bg-slate-50"
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-lg border border-slate-100 flex items-center justify-center bg-slate-50 text-slate-400 mx-auto" title="Aucune image">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                      </td>

                      {/* Product Name */}
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        <div className="flex flex-col">
                          <span>{prod.name}</span>
                          <span className="text-[10px] text-slate-400 font-normal mt-0.5 truncate max-w-[150px]">{prod.description || '—'}</span>
                        </div>
                      </td>

                      {/* Barcode */}
                      <td className="px-4 py-3 font-mono font-medium text-slate-500">
                        {prod.barcode}
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600 border border-slate-150">
                          {prod.category?.name}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 text-right font-bold text-slate-800">
                        {prod.price.toFixed(2)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        {confirmDeleteProductId === prod.id ? (
                          <div className="flex items-center gap-1.5 justify-center">
                            <span className="text-[10px] font-bold text-red-650 bg-red-50 border border-red-100 rounded px-1.5 py-0.5">Supprimer ?</span>
                            <button
                              onClick={() => {
                                if (prod.id) {
                                  onDeleteProduct(prod.id);
                                  setConfirmDeleteProductId(null);
                                }
                              }}
                              className="rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
                            >
                              Oui
                            </button>
                            <button
                              onClick={() => setConfirmDeleteProductId(null)}
                              className="rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                            >
                              Non
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => onEditProduct(prod)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-50 hover:text-teal-600 transition-colors cursor-pointer"
                              title="Modifier la fiche"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteProductId(prod.id!)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                              title="Supprimer la fiche"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Right Section: Categories List (Spans 4 columns) */}
        <section className="xl:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-teal-600" />
              Classifications / Catégories
            </h3>
            <span className="text-[10px] font-bold text-slate-450 uppercase">
              {categories.length} classes
            </span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {categories.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">Aucune catégorie existante.</div>
            ) : (
              categories.map((cat) => {
                const count = getProductCountForCategory(cat.id);
                const isConfirmingDelete = confirmDeleteCategoryId === cat.id;

                return (
                  <div 
                    key={cat.id} 
                    className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 hover:shadow-sm transition-all space-y-2 flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="font-bold text-slate-800 text-xs truncate" title={cat.name}>
                          {cat.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 truncate max-w-[170px]" title={cat.description}>
                          {cat.description || 'Sans description'}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200 shrink-0">
                        {count} {count > 1 ? 'lots' : 'lot'}
                      </span>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="bg-red-50 border border-red-100 rounded-lg p-2 flex items-center justify-between text-[10px]">
                        <span className="text-red-700 font-bold">Confirmer suppression ?</span>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => cat.id && onDeleteCategory(cat.id)}
                            className="rounded bg-red-600 px-2 py-0.5 font-bold text-white hover:bg-red-700 transition-colors cursor-pointer"
                          >
                            Oui
                          </button>
                          <button
                            onClick={() => setConfirmDeleteCategoryId(null)}
                            className="rounded bg-white border border-slate-200 px-2 py-0.5 font-bold text-slate-600 hover:bg-slate-55 transition-colors cursor-pointer"
                          >
                            Non
                          </button>
                        </div>
                      </div>
                    ) : (
                      count === 0 && cat.id && (
                        <div className="flex justify-end pt-1 border-t border-slate-100/50">
                          <button
                            onClick={() => setConfirmDeleteCategoryId(cat.id!)}
                            className="text-slate-400 hover:text-red-600 rounded p-1 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Supprimer la catégorie"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )
                    )}

                  </div>
                );
              })
            )}
          </div>
        </section>

      </div>

    </div>
  );
};
export default CatalogView;

import React, { useState } from 'react';
import { 
  Search, 
  Pill, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  AlertCircle,
  X
} from 'lucide-react';
import { type Product, type Category, IMAGE_BASE_URL } from '../services/api';

interface BrowseProductsProps {
  products: Product[];
  categories: Category[];
  isPublic?: boolean;
}

export const BrowseProducts: React.FC<BrowseProductsProps> = ({
  products,
  categories,
  isPublic = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Group products by unique details if needed, but since different batches can have different exp dates,
  // we show the active batches. To make it feel like a nice product catalog, we display the batches as separate cards.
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

  // Helper: check expiry date status
  const getExpiryLabel = (dateStr: string) => {
    if (isPublic) return null;
    const today = new Date();
    const expiry = new Date(dateStr);
    const timeDiff = expiry.getTime() - today.getTime();
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (days <= 0) {
      return { label: 'Périmé', text: 'text-rose-600', icon: <AlertCircle className="h-3 w-3 text-rose-500 shrink-0" /> };
    }
    if (days <= 90) {
      return { label: `Périme dans ${days}j`, text: 'text-amber-600', icon: <Clock className="h-3 w-3 text-amber-500 shrink-0" /> };
    }
    return { label: `Expire le ${expiry.toLocaleDateString('fr-FR')}`, text: 'text-slate-500', icon: <Calendar className="h-3 w-3 text-slate-400 shrink-0" /> };
  };

  // Helper: check stock level status
  const getStockStatus = (prod: Product) => {
    if (isPublic) {
      if (prod.stockQuantity === 0) {
        return { label: 'En rupture', text: 'text-red-655 bg-red-50 border-red-100', icon: <AlertCircle className="h-3 w-3" /> };
      }
      return { label: 'En stock', text: 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: <CheckCircle className="h-3 w-3" /> };
    }
    if (prod.stockQuantity === 0) {
      return { label: 'Rupture', text: 'text-red-655 bg-red-50 border-red-100', icon: <AlertCircle className="h-3 w-3" /> };
    }
    if (prod.stockQuantity <= prod.minStockAlert) {
      return { label: 'Faible', text: 'text-amber-700 bg-amber-50 border-amber-100', icon: <AlertTriangle className="h-3 w-3" /> };
    }
    return { label: `${prod.stockQuantity} en stock`, text: 'text-emerald-700 bg-emerald-50 border-emerald-100', icon: <CheckCircle className="h-3 w-3" /> };
  };

  return (
    <div className="space-y-6 animate-fadeIn duration-250">
      
      {/* Header */}
      <header className="border-b border-slate-100 pb-5">
        <h2 className="text-xl font-bold text-slate-800">Parcourir les Produits</h2>
        <p className="text-xs text-slate-400 font-medium">Recherchez et explorez le catalogue visuel des médicaments disponibles.</p>
      </header>

      {/* Search Bar & Category Ribbon */}
      <div className="space-y-4">
        
        {/* Search */}
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Rechercher un médicament (nom, code-barres, description...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
        </div>

        {/* Categories Ribbon (Horizontal scrollable selector) */}
        <div className="flex gap-2 overflow-x-auto pb-2 pr-1 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/10'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Tous les Produits
          </button>
          
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                selectedCategory === String(cat.id)
                  ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/10'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of Product Cards */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center shadow-md shadow-slate-100/30">
          <AlertTriangle className="h-10 w-10 text-slate-350 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 text-sm">Aucun produit ne correspond à vos critères</h3>
          <p className="text-[11px] text-slate-405 mt-1">Essayez de modifier votre recherche ou de sélectionner une autre catégorie.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((prod) => {
            const expiry = getExpiryLabel(prod.expiryDate);
            const stock = getStockStatus(prod);

            return (
              <div
                key={prod.id}
                onClick={() => setSelectedProduct(prod)}
                className="group bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm shadow-slate-100/50 hover:shadow-lg hover:border-slate-150 transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                {/* Image card wrapper */}
                <div className="h-44 bg-slate-50 border-b border-slate-50 flex items-center justify-center relative overflow-hidden shrink-0">
                  {prod.imageUrl ? (
                    <img
                      src={`${IMAGE_BASE_URL}${prod.imageUrl}`}
                      alt={prod.name}
                      className="h-full w-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                      <Pill className="h-7 w-7" />
                    </div>
                  )}

                  {/* Stock status tag (Top right overlay) */}
                  <span className={`absolute top-3 right-3 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${stock.text}`}>
                    {stock.label}
                  </span>
                </div>

                {/* Details card wrapper */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  
                  {/* Category and Title */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-teal-650 bg-teal-50 border border-teal-100/40 rounded px-1.5 py-0.25">
                      {prod.category?.name}
                    </span>
                    <h4 className="font-bold text-slate-800 text-xs leading-snug pt-1 group-hover:text-teal-700 transition-colors line-clamp-2">
                      {prod.name}
                    </h4>
                  </div>

                  {/* Expiry and pricing info */}
                  <div className="border-t border-slate-50 pt-2 flex items-center justify-between">
                    {/* Expiry warning */}
                    {expiry ? (
                      <div className={`flex items-center gap-1 text-[9px] font-semibold ${expiry.text}`}>
                        {expiry.icon}
                        <span className="truncate max-w-[100px]">{expiry.label}</span>
                      </div>
                    ) : (
                      <div className="text-[9px] text-slate-400 font-medium">Prix Public</div>
                    )}

                    {/* Price */}
                    <span className="font-extrabold text-slate-850 text-xs text-right">
                      {prod.price.toFixed(2)} <span className="text-[9px] font-bold text-slate-400">DH</span>
                    </span>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Product Details Modal Dialog */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-teal-50 border border-teal-100 px-2.5 py-0.5 text-[9px] font-bold text-teal-750 uppercase tracking-wide">
                  {selectedProduct.category?.name}
                </span>
                <h4 className="font-bold text-slate-800 text-sm">Fiche Médicament</h4>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Split layout (Left: product image, Right: details) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4">
              
              {/* Image card (Left column, spans 5 cols) */}
              <div className="md:col-span-5 bg-slate-50 rounded-2xl border border-slate-100 p-4 flex items-center justify-center h-48 md:h-auto min-h-[180px]">
                {selectedProduct.imageUrl ? (
                  <img
                    src={`${IMAGE_BASE_URL}${selectedProduct.imageUrl}`}
                    alt={selectedProduct.name}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center space-y-2">
                    <div className="h-16 w-16 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center mx-auto">
                      <Pill className="h-8 w-8" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 block">Aucun visuel disponible</span>
                  </div>
                )}
              </div>

              {/* Data sheets (Right column, spans 7 cols) */}
              <div className="md:col-span-7 space-y-4">
                
                {/* Title & Description */}
                <div>
                  <h3 className="text-base font-bold text-slate-800">{selectedProduct.name}</h3>
                  <p className="text-xs text-slate-500 italic mt-0.5 whitespace-pre-line">
                    {selectedProduct.description || "Aucune description fournie pour ce médicament."}
                  </p>
                </div>

                {/* Grid details */}
                <div className="grid grid-cols-2 gap-3 text-xs border-t border-b border-slate-50 py-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Code-barres</span>
                    <span className="font-mono text-slate-700 block font-semibold">{selectedProduct.barcode}</span>
                  </div>
                  {!isPublic && (
                    <>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Référence Lot</span>
                        <span className="font-mono text-slate-700 block font-semibold">#LOT-{selectedProduct.id}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Date Péremption</span>
                        <span className="font-medium text-slate-700 block">
                          {new Date(selectedProduct.expiryDate).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">État du Lot</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${getExpiryLabel(selectedProduct.expiryDate)?.text}`}>
                          {getExpiryLabel(selectedProduct.expiryDate)?.label}
                        </span>
                      </div>
                    </>
                  )}
                  {isPublic && (
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Disponibilité</span>
                      <span className={`block font-bold ${selectedProduct.stockQuantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {selectedProduct.stockQuantity > 0 ? 'En Stock (Disponible)' : 'Rupture de stock'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Stock parameters */}
                {!isPublic ? (
                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Quantité disponible</span>
                      <span className="text-sm font-extrabold text-slate-800">{selectedProduct.stockQuantity} pcs</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Seuil d'alerte critique</span>
                      <span className="text-sm font-extrabold text-slate-700">{selectedProduct.minStockAlert} pcs</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-medium">Achat direct en pharmacie</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">VitalStock</span>
                  </div>
                )}

                {/* Pricing details */}
                {!isPublic ? (
                  <div className="text-xs space-y-1 bg-teal-50/40 border border-teal-100/50 rounded-xl p-3">
                    <div className="flex justify-between text-slate-500">
                      <span>Prix de vente HT :</span>
                      <span>{(selectedProduct.price / 1.20).toFixed(2)} DH</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>TVA (20% incluse) :</span>
                      <span>{(selectedProduct.price - (selectedProduct.price / 1.20)).toFixed(2)} DH</span>
                    </div>
                    <div className="flex justify-between text-slate-800 font-extrabold border-t border-teal-100/40 pt-1.5 mt-1.5">
                      <span>PRIX DE VENTE TTC :</span>
                      <span>{selectedProduct.price.toFixed(2)} DH</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs bg-teal-50/40 border border-teal-100/40 rounded-xl p-4 flex items-center justify-between">
                    <span className="font-bold text-slate-650">Prix public TTC :</span>
                    <span className="text-lg font-black text-teal-700">{selectedProduct.price.toFixed(2)} DH</span>
                  </div>
                )}

              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex justify-end pt-4 border-t border-slate-100 mt-6">
              <button
                onClick={() => setSelectedProduct(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Fermer la fiche
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default BrowseProducts;

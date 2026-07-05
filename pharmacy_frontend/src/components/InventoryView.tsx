import React, { useState, useEffect } from 'react';
import { 
  Search, 
  AlertTriangle, 
  Calendar, 
  AlertCircle, 
  CheckCircle,
  Clock,
  Edit3,
  Trash2,
  Plus,
  X,
  Loader2
} from 'lucide-react';
import { productApi, type Product } from '../services/api';

interface InventoryViewProps {
  products: Product[];
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
  onRefresh: () => void;
  initialFilter?: 'all' | 'low-stock' | 'expiry';
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onEditProduct,
  onDeleteProduct,
  onRefresh,
  initialFilter = 'all'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubTab, setSelectedSubTab] = useState<'all' | 'low-stock' | 'expiry'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Quick Refill modal states
  const [refillProduct, setRefillProduct] = useState<Product | null>(null);
  const [refillQuantity, setRefillQuantity] = useState<number>(10);
  const [submittingRefill, setSubmittingRefill] = useState(false);
  const [refillError, setRefillError] = useState<string | null>(null);

  // Sync with initial filter when navigating from home stats cards
  useEffect(() => {
    setSelectedSubTab(initialFilter);
  }, [initialFilter]);

  // Compute status helpers for each batch row
  const getProductStatus = (prod: Product) => {
    const today = new Date();
    const expiry = new Date(prod.expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));

    // Expiry checks
    if (daysToExpiry <= 0) {
      return {
        label: 'Périmé',
        bg: 'bg-rose-50 text-rose-700 border-rose-100',
        text: 'text-rose-600',
        icon: <AlertCircle className="h-3.5 w-3.5" />
      };
    }
    if (daysToExpiry <= 90) {
      return {
        label: `Expire dans ${daysToExpiry}j`,
        bg: 'bg-red-50 text-red-700 border-red-150',
        text: 'text-red-650',
        icon: <Clock className="h-3.5 w-3.5" />
      };
    }

    // Stock checks
    if (prod.stockQuantity === 0) {
      return {
        label: 'Rupture',
        bg: 'bg-red-50 text-red-700 border-red-100',
        text: 'text-red-650',
        icon: <AlertCircle className="h-3.5 w-3.5" />
      };
    }
    if (prod.stockQuantity <= prod.minStockAlert) {
      return {
        label: 'Stock Faible',
        bg: 'bg-amber-50 text-amber-700 border-amber-100',
        text: 'text-amber-600',
        icon: <AlertTriangle className="h-3.5 w-3.5" />
      };
    }

    return {
      label: 'En Stock',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      text: 'text-emerald-600',
      icon: <CheckCircle className="h-3.5 w-3.5" />
    };
  };

  // Filter products list
  const getFilteredProducts = () => {
    let list = products;

    // Filter by subtab
    if (selectedSubTab === 'low-stock') {
      list = list.filter((p) => p.stockQuantity <= p.minStockAlert);
    } else if (selectedSubTab === 'expiry') {
      list = list.filter((p) => {
        const today = new Date();
        const expiry = new Date(p.expiryDate);
        const timeDiff = expiry.getTime() - today.getTime();
        const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
        return days <= 90; // expired or expiring in 90 days
      });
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

  // Metrics counters
  const totalCount = products.length;
  const lowStockCount = products.filter(p => p.stockQuantity <= p.minStockAlert).length;
  const expiringCount = products.filter(p => {
    const today = new Date();
    const expiry = new Date(p.expiryDate);
    const diff = expiry.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24)) <= 90;
  }).length;

  const handleRefillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refillProduct || refillQuantity <= 0) return;
    
    setSubmittingRefill(true);
    setRefillError(null);
    try {
      const updatedProduct = {
        ...refillProduct,
        stockQuantity: refillProduct.stockQuantity + refillQuantity
      };
      await productApi.update(refillProduct.id!, updatedProduct);
      onRefresh(); // Trigger silent refresh in parent dashboard
      setRefillProduct(null);
    } catch (err: any) {
      console.error(err);
      setRefillError("Erreur lors de la mise à jour du stock.");
    } finally {
      setSubmittingRefill(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn duration-250">
      
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Gestion de Stock & Approvisionnement</h2>
          <p className="text-xs text-slate-400 font-medium">Contrôlez les quantités de vos lots, suivez les alertes de péremption et réapprovisionnez.</p>
        </div>
      </header>

      {/* Filter Tabs Cards & Sub-navigation */}
      <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 space-y-4">
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-50 pb-3">
          
          {/* Sub-tabs buttons */}
          <div className="flex bg-slate-100 rounded-xl p-1 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setSelectedSubTab('all')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                selectedSubTab === 'all' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tous les lots ({totalCount})
            </button>
            <button
              onClick={() => setSelectedSubTab('low-stock')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                selectedSubTab === 'low-stock' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-550 hover:text-slate-850'
              }`}
            >
              Stock Critique ({lowStockCount})
            </button>
            <button
              onClick={() => setSelectedSubTab('expiry')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                selectedSubTab === 'expiry' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-550 hover:text-slate-850'
              }`}
            >
              Péremptions Proches ({expiringCount})
            </button>
          </div>

          {/* Search box within stock view */}
          <div className="relative w-full sm:w-[280px]">
            <input
              type="text"
              placeholder="Rechercher lot, médicament..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
          </div>

        </div>

        {/* Inventory list table */}
        <div className="overflow-x-auto border border-slate-50 rounded-xl">
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <AlertTriangle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-650 text-xs">Aucun lot de stock ne correspond à ces critères</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Modifiez vos filtres ou effectuez un réapprovisionnement.</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-xs text-slate-500">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-450 border-b border-slate-100">
                <tr>
                  <th scope="col" className="px-4 py-3">Réf Lot</th>
                  <th scope="col" className="px-4 py-3">Médicament</th>
                  <th scope="col" className="px-4 py-3">Code-barres</th>
                  <th scope="col" className="px-4 py-3">Date Péremption</th>
                  <th scope="col" className="px-4 py-3 text-right">Quantité Stock</th>
                  <th scope="col" className="px-4 py-3 text-center">Statut Alerte</th>
                  <th scope="col" className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredProducts.map((prod) => {
                  const status = getProductStatus(prod);
                  
                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      {/* Lot Ref ID */}
                      <td className="px-4 py-3 font-mono font-semibold text-slate-700">
                        #LOT-{prod.id}
                      </td>

                      {/* Product Name */}
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {prod.name}
                      </td>

                      {/* Barcode */}
                      <td className="px-4 py-3 font-mono font-medium text-slate-500">
                        {prod.barcode}
                      </td>

                      {/* Expiry Date */}
                      <td className="px-4 py-3 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{new Date(prod.expiryDate).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </td>

                      {/* Quantity stock */}
                      <td className="px-4 py-3 text-right font-bold text-slate-800">
                        {prod.stockQuantity} <span className="text-[10px] text-slate-400 font-normal">pcs</span>
                      </td>

                      {/* Alert tag */}
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${status.bg}`}>
                          {status.icon}
                          {status.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        {confirmDeleteId === prod.id ? (
                          <div className="flex items-center gap-1.5 justify-center">
                            <span className="text-[10px] font-bold text-red-650 bg-red-50 border border-red-100 rounded px-1.5 py-0.5">Supprimer ?</span>
                            <button
                              onClick={() => {
                                if (prod.id) {
                                  onDeleteProduct(prod.id);
                                  setConfirmDeleteId(null);
                                }
                              }}
                              className="rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
                            >
                              Oui
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-55 transition-colors shadow-sm cursor-pointer"
                            >
                              Non
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-center items-center gap-1.5">
                            <button
                              onClick={() => {
                                setRefillProduct(prod);
                                setRefillQuantity(10);
                                setRefillError(null);
                              }}
                              className="rounded-lg px-2.5 py-1 bg-teal-50 text-teal-700 hover:bg-teal-100 font-bold transition-all cursor-pointer flex items-center gap-1 text-[10px] border border-teal-150"
                              title="Ajouter du stock rapidement"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>+ Réappro</span>
                            </button>
                            <button
                              onClick={() => onEditProduct(prod)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-50 hover:text-teal-600 transition-colors cursor-pointer"
                              title="Ajuster le stock / Modifier lot"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(prod.id!)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                              title="Retirer le lot"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

      </section>

      {/* Quick Stock Refill Modal Overlay */}
      {refillProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-800 text-sm">Réapprovisionnement Rapide</h4>
              <button
                onClick={() => setRefillProduct(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Content & Form */}
            <form onSubmit={handleRefillSubmit} className="space-y-4 pt-4">
              
              {/* Product brief info */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs space-y-1">
                <p className="font-bold text-slate-800">{refillProduct.name}</p>
                <div className="flex justify-between text-slate-500">
                  <span>Code-barres: <span className="font-mono">{refillProduct.barcode}</span></span>
                  <span>Stock actuel: <span className="font-bold text-slate-700">{refillProduct.stockQuantity} pcs</span></span>
                </div>
              </div>

              {refillError && (
                <div className="rounded-lg bg-red-50 border border-red-100 p-2.5 text-[11px] text-red-700">
                  {refillError}
                </div>
              )}

              {/* Quantity input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quantité à ajouter</label>
                <input
                  type="number"
                  min="1"
                  value={refillQuantity}
                  onChange={(e) => setRefillQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-750 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  required
                  disabled={submittingRefill}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRefillProduct(null)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
                  disabled={submittingRefill}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100 cursor-pointer disabled:opacity-50"
                  disabled={submittingRefill}
                >
                  {submittingRefill ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <span>Valider (+ {refillQuantity})</span>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
export default InventoryView;

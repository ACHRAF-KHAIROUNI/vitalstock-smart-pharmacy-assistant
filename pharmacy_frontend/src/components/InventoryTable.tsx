import React, { useState } from 'react';
import { Edit2, Trash2, ShieldAlert, AlertTriangle, CheckCircle, Search } from 'lucide-react';
import type { Product } from '../services/api';
import { IMAGE_BASE_URL } from '../services/api';

interface InventoryTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ products, onEdit, onDelete }) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  
  // Helper to determine status and badge style
  const getStockStatus = (product: Product) => {
    const today = new Date();
    const expiry = new Date(product.expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysToExpiry <= 0) {
      return {
        label: 'Périmé',
        bg: 'bg-red-50 text-red-700 border-red-100',
        icon: <ShieldAlert className="h-3.5 w-3.5" />,
      };
    }

    if (product.stockQuantity === 0) {
      return {
        label: 'Rupture',
        bg: 'bg-rose-50 text-rose-700 border-rose-100',
        icon: <ShieldAlert className="h-3.5 w-3.5" />,
      };
    }

    if (product.stockQuantity <= product.minStockAlert) {
      return {
        label: 'Alerte Stock',
        bg: 'bg-amber-50 text-amber-700 border-amber-100',
        icon: <AlertTriangle className="h-3.5 w-3.5" />,
      };
    }

    if (daysToExpiry <= 90) {
      return {
        label: 'Périme bientôt',
        bg: 'bg-orange-50 text-orange-700 border-orange-100',
        icon: <AlertTriangle className="h-3.5 w-3.5" />,
      };
    }

    return {
      label: 'Normal',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      icon: <CheckCircle className="h-3.5 w-3.5" />,
    };
  };

  const getExpiryStyle = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysToExpiry <= 0) {
      return 'text-red-600 font-bold';
    }
    if (daysToExpiry <= 90) {
      return 'text-orange-600 font-semibold';
    }
    return 'text-slate-600';
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-100/40">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4">Médicament</th>
              <th className="px-6 py-4">Code-barres</th>
              <th className="px-6 py-4">Catégorie</th>
              <th className="px-6 py-4">Prix</th>
              <th className="px-6 py-4 text-center">Quantité / Alerte</th>
              <th className="px-6 py-4">Péremption</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Search className="h-8 w-8 text-slate-300" />
                    <p className="font-medium text-slate-600">Aucun médicament trouvé</p>
                    <p className="text-xs text-slate-400">Essayez d'ajuster vos filtres ou d'ajouter un nouveau produit.</p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const status = getStockStatus(product);
                return (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Medicine Name & Image */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center">
                          {product.imageUrl ? (
                            <img 
                              src={`${IMAGE_BASE_URL}${product.imageUrl}`} 
                              alt={product.name} 
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-6 w-6 rounded-md bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs">
                              {product.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{product.name}</p>
                          <p className="text-xs text-slate-400 line-clamp-1 max-w-[200px]" title={product.description}>
                            {product.description || 'Aucune description'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Barcode */}
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      {product.barcode}
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200">
                        {product.category?.name}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {product.price.toFixed(2)} DH
                    </td>

                    {/* Stock level */}
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className={`text-base font-bold ${
                          product.stockQuantity === 0 
                            ? 'text-red-600' 
                            : product.stockQuantity <= product.minStockAlert 
                            ? 'text-amber-600' 
                            : 'text-slate-800'
                        }`}>
                          {product.stockQuantity}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Seuil: {product.minStockAlert}
                        </span>
                      </div>
                    </td>

                    {/* Expiration date */}
                    <td className="px-6 py-4">
                      <span className={`text-xs ${getExpiryStyle(product.expiryDate)}`}>
                        {formatDate(product.expiryDate)}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.bg}`}>
                        {status.icon}
                        {status.label}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="px-6 py-4 text-right">
                      {confirmDeleteId === product.id ? (
                        <div className="flex items-center gap-1.5 justify-end">
                          <span className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded px-1.5 py-0.5">Supprimer ?</span>
                          <button
                            onClick={() => {
                              if (product.id) {
                                onDelete(product.id);
                                setConfirmDeleteId(null);
                              }
                            }}
                            className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 transition-colors shadow-sm"
                          >
                            Oui
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                          >
                            Non
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => onEdit(product)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                            title="Modifier"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => product.id && setConfirmDeleteId(product.id)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

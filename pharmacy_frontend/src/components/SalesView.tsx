import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  UserCheck, 
  FileText, 
  Printer, 
  Calendar,
  AlertTriangle,
  X
} from 'lucide-react';
import { saleApi, type Product, type Sale, type SaleItem, type Category } from '../services/api';
import { InvoicePrint } from './InvoicePrint';

interface SalesViewProps {
  products: Product[];
  categories: Category[];
  onSaleSuccess: () => void;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export const SalesView: React.FC<SalesViewProps> = ({ products, categories, onSaleSuccess }) => {
  // Search & Cart states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Checkout Info states
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [clientName, setClientName] = useState('');
  const [prescriptionDetails, setPrescriptionDetails] = useState('');

  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  // Filter products for search list (only show products with stock > 0)
  const getSearchProducts = () => {
    let list = products.filter(p => p.stockQuantity > 0);

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category?.id === Number(selectedCategory));
    }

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

  const searchableProducts = getSearchProducts();

  // Add product to cart
  const addToCart = (product: Product) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);

    if (existingIndex > -1) {
      // Check if we exceed stock
      if (cart[existingIndex].quantity >= product.stockQuantity) {
        alert(`Stock insuffisant pour ajouter plus de unités de ${product.name}`);
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  // Update quantity in cart
  const updateQuantity = (productId: number, newQty: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;

    if (newQty <= 0) {
      // Remove from cart
      setCart(cart.filter(i => i.product.id !== productId));
      return;
    }

    if (newQty > item.product.stockQuantity) {
      alert(`Le stock disponible pour ce lot est de ${item.product.stockQuantity} unités.`);
      return;
    }

    setCart(
      cart.map((i) =>
        i.product.id === productId ? { ...i, quantity: newQty } : i
      )
    );
  };

  // Remove item from cart
  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  // Price calculations (Prices in database already include 20% VAT)
  const calculateTotalTTC = () => {
    return cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  };

  const totalTTC = calculateTotalTTC();
  const totalHT = totalTTC / 1.20;
  const totalTVA = totalTTC - totalHT;

  // Confirm Sale
  const handleConfirmSale = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      setError('Votre panier est vide.');
      return;
    }

    setLoading(true);
    setError(null);

    // Map cart items to backend format
    const items: SaleItem[] = cart.map((item) => ({
      product: { id: item.product.id } as Product,
      quantity: item.quantity,
    }));

    const saleData: Sale = {
      clientName: isAnonymous ? 'Anonyme' : clientName.trim(),
      prescriptionDetails: isAnonymous ? '' : prescriptionDetails.trim(),
      items,
    };

    try {
      const response = await saleApi.create(saleData);
      setCompletedSale(response);
      setCart([]); // Clear cart
      setClientName('');
      setPrescriptionDetails('');
      onSaleSuccess(); // Refresh inventory stats
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data || 
        "Une erreur est survenue lors de l'enregistrement de la vente."
      );
    } finally {
      setLoading(false);
    }
  };

  // Clear completed sale view and start a new checkout
  const startNewSale = () => {
    setCompletedSale(null);
    setError(null);
  };

  // Trigger print dialog
  const handlePrint = () => {
    window.print();
  };



  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Left Column: Product Finder (Grid spans 7 columns) */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-md shadow-slate-100/40 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-800 text-base">Recherche de Médicaments</h3>
          <span className="text-xs font-semibold text-slate-400">
            {searchableProducts.length} lots disponibles
          </span>
        </div>

        {/* Search Bar input with Quick Clear */}
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher nom, code-barre ou lot..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-755 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-650 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Categories Ribbon (Horizontal scrollable selector) */}
        <div className="flex gap-2 overflow-x-auto pb-2 pr-1 no-scrollbar text-[11px] border-b border-slate-50">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-3.5 py-1.5 font-bold transition-all shrink-0 cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Tous
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`rounded-full px-3.5 py-1.5 font-bold transition-all shrink-0 cursor-pointer border ${
                selectedCategory === String(cat.id)
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Search list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
          {searchableProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400">
              <AlertTriangle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="font-medium text-slate-600">Aucun produit disponible</p>
              <p className="text-xs text-slate-400">Vérifiez les codes-barres ou réapprovisionnez le stock.</p>
            </div>
          ) : (
            searchableProducts.map((prod) => {
              const inCartCount = cart.find((i) => i.product.id === prod.id)?.quantity || 0;
              const remainingStock = prod.stockQuantity - inCartCount;

              return (
                <div 
                  key={prod.id} 
                  className={`rounded-xl border p-4 transition-all flex flex-col justify-between ${
                    remainingStock === 0 
                      ? 'border-slate-100 bg-slate-50/50 opacity-60' 
                      : 'border-slate-100 hover:border-teal-300 hover:shadow-md hover:shadow-teal-50/20 bg-white'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="font-semibold text-slate-800 text-sm leading-tight">{prod.name}</h4>
                      <span className="text-xs font-bold text-slate-800 shrink-0">
                        {prod.price.toFixed(2)} DH
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono">Lot #{prod.id} / {prod.barcode}</p>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] pt-1">
                      <span className="rounded bg-slate-150 px-1.5 py-0.5 font-medium text-slate-500 border border-slate-200">
                        {prod.category?.name}
                      </span>
                      <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-medium border ${
                        remainingStock <= prod.minStockAlert 
                          ? 'bg-amber-50 text-amber-600 border-amber-100' 
                          : 'bg-teal-50 text-teal-600 border-teal-100'
                      }`}>
                        Stock: {remainingStock}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-2">
                      <Calendar className="h-3 w-3 shrink-0" />
                      <span>Exp: {new Date(prod.expiryDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => addToCart(prod)}
                    disabled={remainingStock <= 0}
                    className={`mt-4 w-full flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                      remainingStock <= 0 
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                        : 'bg-teal-50 text-teal-700 hover:bg-teal-600 hover:text-white hover:shadow-md shadow-teal-50'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Ajouter
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Right Column: Checkout & Cart (Grid spans 5 columns) */}
      <section className="lg:col-span-5 space-y-6">
        
        {/* Shopping Cart List */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-md shadow-slate-100/40 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-teal-600" />
              <h3 className="font-bold text-slate-800 text-base">Panier de Vente</h3>
            </div>
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-600 border border-teal-100">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} articles
            </span>
          </div>

          {/* Cart list items */}
          <div className="divide-y divide-slate-50 max-h-[250px] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Le panier est vide. Sélectionnez des médicaments à gauche.
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  
                  {/* Name and unit price */}
                  <div className="flex-1 min-w-0">
                    <h5 className="font-semibold text-slate-800 truncate" title={item.product.name}>
                      {item.product.name}
                    </h5>
                    <p className="text-xs text-slate-400 font-medium">
                      {item.product.price.toFixed(2)} DH/pc
                    </p>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center gap-2 shrink-0 bg-slate-50 rounded-lg p-0.5 border border-slate-100">
                    <button
                      onClick={() => updateQuantity(item.product.id!, item.quantity - 1)}
                      className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-700 hover:shadow-sm transition-all"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id!, item.quantity + 1)}
                      className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-700 hover:shadow-sm transition-all"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Subtotal & Delete */}
                  <div className="flex items-center gap-2 text-right shrink-0">
                    <span className="font-bold text-slate-800 text-xs">
                      {(item.product.price * item.quantity).toFixed(2)} DH
                    </span>
                    <button
                      onClick={() => item.product.id && removeFromCart(item.product.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

          {/* Pricing totals breakdown */}
          {cart.length > 0 && (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500 font-medium">
                <span>Sous-total HT :</span>
                <span className="font-mono">{totalHT.toFixed(2)} DH</span>
              </div>
              <div className="flex justify-between text-slate-500 font-medium">
                <span>TVA (20% incluse) :</span>
                <span className="font-mono">{totalTVA.toFixed(2)} DH</span>
              </div>
              <div className="flex justify-between text-slate-850 font-black text-sm pt-2 border-t border-dashed border-slate-200">
                <span>TOTAL A PAYER (TTC) :</span>
                <span className="font-mono text-teal-700 text-base">{totalTTC.toFixed(2)} DH</span>
              </div>
            </div>
          )}
        </div>

        {/* Customer Information Form */}
        {cart.length > 0 && (
          <form onSubmit={handleConfirmSale} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-md shadow-slate-100/40 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base">Facturation & Patient</h3>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                {error}
              </div>
            )}

            {/* Anonymous Toggle */}
            <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl p-3">
              <div className="flex items-center gap-2">
                {isAnonymous ? (
                  <User className="h-5 w-5 text-slate-400" />
                ) : (
                  <UserCheck className="h-5 w-5 text-teal-600" />
                )}
                <div>
                  <label className="text-xs font-bold text-slate-700">Patient Anonyme</label>
                  <p className="text-[10px] text-slate-400">Ne pas enregistrer de données client</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => {
                  setIsAnonymous(e.target.checked);
                  if (e.target.checked) {
                    setClientName('');
                    setPrescriptionDetails('');
                  }
                }}
                className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
              />
            </div>

            {/* Client info inputs (rendered if anonymous toggle is unchecked) */}
            {!isAnonymous && (
              <div className="space-y-3 pt-1 animate-fadeIn duration-200">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Nom du Client / Patient *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="ex: Rachid El Amrani"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Détails de l'Ordonnance (Optionnel)
                  </label>
                  <textarea
                    rows={2}
                    value={prescriptionDetails}
                    onChange={(e) => setPrescriptionDetails(e.target.value)}
                    placeholder="Médecin prescripteur, date, n° ordonnance..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all resize-none"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Checkout Confirmation Button */}
            <button
              type="submit"
              disabled={loading || cart.length === 0}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span>Enregistrement en cours...</span>
              ) : (
                <>
                  <FileText className="h-4.5 w-4.5" />
                  <span>Confirmer la vente & Générer Facture</span>
                </>
              )}
            </button>
          </form>
        )}
      </section>

      {/* Invoice Viewer Overlay Modal on Checkout Success */}
      {completedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 print:p-0">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300 print:shadow-none print:border-none print:p-0 print:m-0">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                <h4 className="font-bold text-slate-800 text-base">Vente Enregistrée ! Facture Générée</h4>
              </div>
              <button
                onClick={startNewSale}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Receipt Content */}
            <div className="py-4 overflow-y-auto max-h-[70vh] print:max-h-none print:py-0">
              <InvoicePrint sale={completedSale} />
            </div>

            {/* Modal Footer Controls */}
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 print:hidden">
              <button
                onClick={startNewSale}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Fermer
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors shadow-md shadow-teal-100 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Imprimer</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

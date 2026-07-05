import React, { useState, useEffect, useRef } from 'react';
import { X, Pill, Upload, AlertCircle, Loader2 } from 'lucide-react';
import { productApi, type Product, type Category, IMAGE_BASE_URL } from '../services/api';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null; // If present, edit mode
  categories: Category[];
  products: Product[];
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  product,
  categories,
  products,
}) => {
  const isEdit = !!product;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState(0);
  const [stockQuantity, setStockQuantity] = useState(0);
  const [minStockAlert, setMinStockAlert] = useState(0);
  const [expiryDate, setExpiryDate] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  
  // Image states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize fields on load/edit
  useEffect(() => {
    if (isOpen) {
      if (product) {
        setName(product.name);
        setDescription(product.description || '');
        setBarcode(product.barcode);
        setPrice(product.price);
        setStockQuantity(product.stockQuantity);
        setMinStockAlert(product.minStockAlert);
        setExpiryDate(product.expiryDate);
        setCategoryId(product.category?.id || '');
        setImagePreview(product.imageUrl ? `${IMAGE_BASE_URL}${product.imageUrl}` : null);
      } else {
        setName('');
        setDescription('');
        setBarcode('');
        setPrice(0);
        setStockQuantity(0);
        setMinStockAlert(0);
        setExpiryDate('');
        setCategoryId(categories.length > 0 ? categories[0].id || '' : '');
        setImagePreview(null);
      }
      setSelectedFile(null);
      setError(null);
    }
  }, [isOpen, product, categories]);

  // Prefill fields if barcode matches an existing medicine (for new batch)
  useEffect(() => {
    if (!isEdit && isOpen && barcode.trim() !== '') {
      const existingProduct = products.find(
        (p) => p.barcode.trim() === barcode.trim()
      );
      if (existingProduct) {
        setName(existingProduct.name);
        setDescription(existingProduct.description || '');
        setPrice(existingProduct.price);
        setMinStockAlert(existingProduct.minStockAlert);
        setCategoryId(existingProduct.category?.id || '');
        if (existingProduct.imageUrl && !selectedFile) {
          setImagePreview(`${IMAGE_BASE_URL}${existingProduct.imageUrl}`);
        }
      }
    }
  }, [barcode, isEdit, isOpen, products, selectedFile]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!name.trim()) return setError('Le nom du médicament est obligatoire.');
    if (!barcode.trim()) return setError('Le code-barres est obligatoire.');
    if (price <= 0) return setError('Le prix doit être strictement supérieur à 0.');
    if (stockQuantity < 0) return setError('La quantité de stock ne peut pas être négative.');
    if (minStockAlert < 0) return setError("Le seuil d'alerte ne peut pas être négatif.");
    if (!expiryDate) return setError('La date de péremption est obligatoire.');
    if (categoryId === '') return setError('La catégorie est obligatoire.');

    const selectedCategory = categories.find((cat) => cat.id === Number(categoryId));
    if (!selectedCategory) return setError('Catégorie invalide.');

    setLoading(true);
    setError(null);

    // If a product with the same barcode already exists, we inherit its image URL unless the user selected a new file.
    const existingProduct = !isEdit ? products.find((p) => p.barcode.trim() === barcode.trim()) : null;

    const productData: Product = {
      name: name.trim(),
      description: description.trim(),
      barcode: barcode.trim(),
      price,
      stockQuantity,
      minStockAlert,
      expiryDate,
      category: selectedCategory,
      imageUrl: existingProduct ? existingProduct.imageUrl : (isEdit ? product?.imageUrl : undefined),
    };

    try {
      let savedProduct: Product;
      
      if (isEdit && product?.id) {
        savedProduct = await productApi.update(product.id, productData);
      } else {
        savedProduct = await productApi.create(productData);
      }

      // If there's a selected image file, upload it now
      if (selectedFile && savedProduct.id) {
        await productApi.uploadImage(savedProduct.id, selectedFile);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        "Une erreur est survenue lors de l'enregistrement du médicament. Vérifiez que le code-barres est unique."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
              <Pill className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">
              {isEdit ? 'Modifier le Médicament' : 'Ajouter un Médicament'}
            </h3>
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
            <div className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-100">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Grid fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left side inputs */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Nom du médicament *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Doliprane 1000mg"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Code-barres *
                </label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="ex: 3400934892415"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  disabled={loading}
                />
                {barcode.trim() !== '' && !isEdit && products.some(p => p.barcode.trim() === barcode.trim()) && (
                  <span className="text-[10px] text-teal-600 font-semibold block mt-1">
                    ✓ Produit existant. Nouveau lot détecté (les détails ont été pré-remplis).
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Prix (DH) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    placeholder="0.00"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Catégorie *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    disabled={loading}
                  >
                    <option value="" disabled>Choisir...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Stock Initial *
                  </label>
                  <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    placeholder="0"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Seuil d'alerte *
                  </label>
                  <input
                    type="number"
                    value={minStockAlert}
                    onChange={(e) => setMinStockAlert(Number(e.target.value))}
                    placeholder="5"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Right side inputs & Image */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Date de péremption *
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Indications, posologie..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all resize-none"
                  disabled={loading}
                />
              </div>

              {/* Image Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Photo du médicament
                </label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                <div 
                  onClick={triggerFileSelect}
                  className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-4 cursor-pointer hover:bg-slate-50 hover:border-teal-400 transition-all group h-[115px]"
                >
                  {imagePreview ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="max-h-[95px] rounded-lg object-contain"
                      />
                      <div className="absolute inset-0 bg-black/40 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium">
                        Remplacer la photo
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-slate-400 group-hover:text-teal-600 transition-colors mb-1" />
                      <span className="text-xs font-medium text-slate-600">Choisir une image</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">Format JPG, PNG (Max 5Mo)</span>
                    </>
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sauvegarde...
                </>
              ) : (
                isEdit ? 'Enregistrer les modifications' : 'Ajouter le médicament'
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

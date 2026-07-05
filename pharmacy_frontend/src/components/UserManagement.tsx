import React, { useState, useEffect } from 'react';
import { 
  userApi, 
  type User as UserType 
} from '../services/api';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Edit3, 
  X, 
  Key, 
  ShieldAlert, 
  Check, 
  AlertTriangle,
  Loader2
} from 'lucide-react';

interface UserManagementProps {
  currentUser: UserType;
  onRefreshStats?: () => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({
  currentUser
}) => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal States
  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  
  // Form fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'MANAGER' | 'SELLER'>('SELLER');

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userApi.getAll();
      setUsers(data);
    } catch (err: any) {
      console.error(err);
      setError("Impossible de charger les utilisateurs. Assurez-vous d'être connecté comme Administrateur.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setUsername('');
    setPassword('');
    setFullName('');
    setRole('SELLER');
    setError(null);
    setIsOpen(true);
  };

  const openEditModal = (user: UserType) => {
    setEditingUser(user);
    setUsername(user.username);
    setPassword(''); // On laisse vide pour ne changer que si rempli
    setFullName(user.fullName);
    setRole(user.role);
    setError(null);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!username.trim() || !fullName.trim() || (!editingUser && !password.trim())) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      const payload: UserType = {
        username: username.trim(),
        fullName: fullName.trim(),
        role
      };
      if (password.trim() !== '') {
        payload.password = password.trim();
      }

      if (editingUser) {
        await userApi.update(editingUser.id!, payload);
        setSuccess(`Utilisateur "${fullName}" modifié avec succès !`);
      } else {
        await userApi.create(payload);
        setSuccess(`Utilisateur "${fullName}" créé avec succès !`);
      }

      setIsOpen(false);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data || "Une erreur est survenue lors de l'enregistrement de l'utilisateur.");
    }
  };

  const handleDelete = async (user: UserType) => {
    if (user.username === 'admin') {
      alert("Impossible de supprimer le compte administrateur principal.");
      return;
    }
    if (user.id === currentUser.id) {
      alert("Vous ne pouvez pas supprimer votre propre compte en cours d'utilisation.");
      return;
    }
    
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.fullName}" ?`)) {
      return;
    }

    setError(null);
    setSuccess(null);
    try {
      await userApi.delete(user.id!);
      setSuccess(`Utilisateur "${user.fullName}" supprimé.`);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data || "Une erreur est survenue lors de la suppression.");
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn duration-250">
      
      {/* Header */}
      <header className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Gestion des Utilisateurs</h2>
          <p className="text-xs text-slate-400 font-medium">Créez et gérez les comptes du personnel (Vendeurs, Managers et Administrateurs).</p>
        </div>
        
        <button
          onClick={openCreateModal}
          className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-500/10 flex items-center justify-center gap-2 cursor-pointer self-start"
        >
          <UserPlus className="h-4 w-4" />
          <span>Ajouter un Utilisateur</span>
        </button>
      </header>

      {/* Notifications */}
      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-150 p-4 text-xs text-emerald-800 flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-xs text-red-800 flex items-center gap-2">
          <ShieldAlert className="h-4.5 w-4.5 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table Listing */}
      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-650 mx-auto mb-2" />
          <p className="text-xs text-slate-500">Chargement de la liste des comptes...</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-md shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Nom complet</th>
                  <th className="px-6 py-4">Nom d'utilisateur</th>
                  <th className="px-6 py-4">Rôle</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs text-slate-650">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Full Name */}
                    <td className="px-6 py-4 font-bold text-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[11px] shrink-0 border border-slate-200/50">
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <span>{u.fullName}</span>
                      </div>
                    </td>

                    {/* Username */}
                    <td className="px-6 py-4 font-mono font-semibold text-slate-600">
                      {u.username}
                    </td>

                    {/* Role badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : u.role === 'MANAGER'
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}>
                        {u.role === 'ADMIN' ? 'Administrateur' : u.role === 'MANAGER' ? 'Manager' : 'Vendeur'}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="px-6 py-4 text-right space-x-2 shrink-0">
                      <button
                        onClick={() => openEditModal(u)}
                        className="text-slate-450 hover:text-teal-600 p-1.5 rounded-lg hover:bg-teal-50/40 transition-colors cursor-pointer"
                        title="Modifier"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          u.username === 'admin' || u.id === currentUser.id
                            ? 'text-slate-250 cursor-not-allowed'
                            : 'text-slate-455 hover:text-red-600 hover:bg-red-50'
                        }`}
                        disabled={u.username === 'admin' || u.id === currentUser.id}
                        title={u.username === 'admin' ? "Compte racine intouchable" : "Supprimer"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Edit / Create Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-teal-600" />
                <h4 className="font-bold text-slate-800 text-sm">
                  {editingUser ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
                </h4>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Nom complet *</label>
                <input
                  type="text"
                  placeholder="Ex : Achraf Bennani"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  required
                />
              </div>

              {/* Username */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Identifiant de connexion *</label>
                <input
                  type="text"
                  placeholder="Ex : abennani"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-750 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  required
                  disabled={editingUser?.username === 'admin'}
                />
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">
                    Mot de passe {editingUser ? "" : "*"}
                  </label>
                  {editingUser && (
                    <span className="text-[9px] text-slate-400 italic font-medium">Laisser vide pour ne pas modifier</span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder={editingUser ? "••••••••" : "Saisir le mot de passe"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                    required={!editingUser}
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Key className="h-4 w-4" />
                  </div>
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Rôle d'accès *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                  disabled={editingUser?.username === 'admin'}
                >
                  <option value="SELLER">Vendeur (Caisse & Historique uniquement)</option>
                  <option value="MANAGER">Manager (Accès complet sauf gestion utilisateurs)</option>
                  <option value="ADMIN">Administrateur (Contrôle total & utilisateurs)</option>
                </select>
              </div>

              {editingUser?.username === 'admin' && (
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 flex items-start gap-2 text-[10px] text-amber-800">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>Le compte administrateur racine "admin" ne peut pas être désactivé ou changer de rôle.</span>
                </div>
              )}

              {/* Modal Footer buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-500/10 cursor-pointer"
                >
                  {editingUser ? "Enregistrer" : "Créer le compte"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
export default UserManagement;

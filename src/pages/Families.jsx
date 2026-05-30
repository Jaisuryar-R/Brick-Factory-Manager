import { useState, useMemo } from "react";
import { useFamilies } from "../hooks/useFamilies";
import { useCycles } from "../hooks/useCycles";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useAdvances } from "../hooks/useAdvances";
import { useToast } from "../components/Toast";
import { getFamilyStats } from "../utils/calculations";
import FamilyCard from "../components/FamilyCard";
import { 
  Users, 
  Search, 
  Plus, 
  X, 
  User, 
  Phone, 
  MapPin, 
  Notebook 
} from "lucide-react";

export const Families = () => {
  const { families, addFamily, updateFamily, deleteFamily, loading } = useFamilies();
  const { activeCycle } = useCycles();
  const { brickEntries } = useBrickEntries();
  const { advances } = useAdvances();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState(null);

  // Form Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const filteredFamilies = useMemo(() => {
    return families.filter(f => 
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      (f.phone && f.phone.includes(search)) ||
      (f.address && f.address.toLowerCase().includes(search.toLowerCase()))
    );
  }, [families, search]);

  const handleOpenAdd = () => {
    setEditingFamily(null);
    setName("");
    setPhone("");
    setAddress("");
    setNotes("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (family) => {
    setEditingFamily(family);
    setName(family.name);
    setPhone(family.phone || "");
    setAddress(family.address || "");
    setNotes(family.notes || "");
    setIsModalOpen(true);
  };

  const handleDelete = async (familyId) => {
    if (window.confirm("Are you sure you want to delete this family?\n\nThis will permanently delete all daily brick logs and advance/expense records associated with this family. This action CANNOT be undone.")) {
      try {
        await deleteFamily(familyId);
        showToast("Worker family deleted successfully", "success");
      } catch (_err) {
        showToast("Failed to delete family", "error");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Family Name is required", "warning");
      return;
    }

    try {
      if (editingFamily) {
        await updateFamily(editingFamily.familyId, name, phone, address, notes);
        showToast("Worker family details updated", "success");
      } else {
        await addFamily(name, phone, address, notes);
        showToast("New worker family added successfully", "success");
      }
      setIsModalOpen(false);
    } catch (_err) {
      showToast("Failed to save worker family", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 font-bold text-slate-500 dark:text-slate-400">Loading worker directory...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex justify-between items-center">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Worker Directory
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
            Manage worker families and view current balances
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-orange-500 hover:bg-orange-655 text-white font-bold text-sm rounded-xl shadow-md shadow-orange-500/10 min-h-[44px] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Add Family
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, address..."
          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-medium text-slate-850 dark:text-white shadow-sm focus:outline-none focus:border-orange-500 min-h-[48px]"
        />
      </div>

      {/* Grid of Families */}
      {filteredFamilies.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="font-bold text-slate-500 dark:text-slate-400">
            {search ? "No matches found for your search." : "No worker families registered yet."}
          </p>
          {!search && (
            <button
              onClick={handleOpenAdd}
              className="mt-4 px-5 py-2.5 bg-orange-500 text-white rounded-xl font-bold text-sm shadow-md shadow-orange-500/10 cursor-pointer"
            >
              Add Family
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredFamilies.map((family) => {
            const stats = activeCycle 
              ? getFamilyStats(family.familyId, activeCycle.cycleId, brickEntries, advances) 
              : null;
            return (
              <FamilyCard
                key={family.familyId}
                family={family}
                stats={stats}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            );
          })}
        </div>
      )}

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-in">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-850 dark:text-white">
                {editingFamily ? "Edit Worker Family" : "Add Worker Family"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              
              {/* Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Family Name / Representative Name *
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Muthu Family"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-850 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-850 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. West Street, Kilakarai"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-850 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Notes / Crew Details
                </label>
                <div className="relative">
                  <Notebook className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. 4 family members, 2 males, 2 females"
                    rows="3"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-850 dark:text-white focus:outline-none focus:border-orange-500 min-h-[80px]"
                  />
                </div>
              </div>

              {/* Save Button */}
              <button
                type="submit"
                className="w-full py-3 mt-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] cursor-pointer"
              >
                {editingFamily ? "Update Details" : "Add Worker Family"}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Families;

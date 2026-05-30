import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCycles } from "../hooks/useCycles";
import { useFamilies } from "../hooks/useFamilies";
import { useAdvances } from "../hooks/useAdvances";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useToast } from "../components/Toast";
import { getFamilyStats } from "../utils/calculations";
import { 
  Calendar, 
  Coins, 
  User, 
  Notebook, 
  Save, 
  Trash2, 
  AlertTriangle, 
  Layers,
  ArrowRight,
  TrendingUp
} from "lucide-react";

export const Advances = () => {
  const { user } = useAuth();
  const { activeCycle } = useCycles();
  const { families } = useFamilies();
  const { brickEntries } = useBrickEntries();
  const { advances, addAdvance, deleteAdvance } = useAdvances();
  const { showToast } = useToast();

  // Form Fields
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("advance");
  const [notes, setNotes] = useState("");

  const categories = [
    { value: "advance", label: "Advance Payment" },
    { value: "food", label: "Food Expense" },
    { value: "travel", label: "Travel Expense" },
    { value: "medical", label: "Medical Expense" },
    { value: "other", label: "Other Expense" }
  ];

  // Filter advances to show only for the active cycle
  const activeAdvances = useMemo(() => {
    if (!activeCycle) return [];
    return advances.filter(a => a.cycleId === activeCycle.cycleId);
  }, [advances, activeCycle]);

  // Compute selected family stats for helper panel
  const selectedFamilyStats = useMemo(() => {
    if (!activeCycle || !selectedFamilyId) return null;
    return getFamilyStats(selectedFamilyId, activeCycle.cycleId, brickEntries, advances);
  }, [selectedFamilyId, activeCycle, brickEntries, advances]);

  // Check if adding this advance will trigger the low balance warning (exceed 80%)
  const newAdvanceWarning = useMemo(() => {
    if (!selectedFamilyStats || !amount || isNaN(Number(amount))) return false;
    const futureTotalAdvances = selectedFamilyStats.totalAdvances + Number(amount);
    return selectedFamilyStats.totalEarned > 0 && (futureTotalAdvances > 0.8 * selectedFamilyStats.totalEarned);
  }, [selectedFamilyStats, amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeCycle) return;
    if (!selectedFamilyId) {
      showToast("Please select a worker family", "warning");
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      showToast("Please enter a valid amount", "warning");
      return;
    }

    const family = families.find(f => f.familyId === selectedFamilyId);

    try {
      await addAdvance(
        activeCycle.cycleId,
        selectedFamilyId,
        family.name,
        date,
        Number(amount),
        category,
        notes
      );
      
      showToast(`Logged ₹${Number(amount).toLocaleString("en-IN")} payout for ${family.name}`, "success");
      
      // Clear fields (keep date & category)
      setSelectedFamilyId("");
      setAmount("");
      setNotes("");
    } catch (err) {
      showToast("Failed to record advance", "error");
    }
  };

  const handleDelete = async (advanceId) => {
    if (window.confirm("Are you sure you want to delete this advance entry? This will update the family's balance immediately.")) {
      try {
        await deleteAdvance(advanceId);
        showToast("Advance record deleted successfully", "success");
      } catch (err) {
        showToast("Failed to delete record", "error");
      }
    }
  };

  // If there is no active cycle, show prompt to create one
  if (!activeCycle) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto my-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg">
        <div className="w-16 h-16 bg-orange-100 dark:bg-orange-950/20 rounded-2xl flex items-center justify-center text-orange-500 mb-6">
          <Calendar className="w-9 h-9" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">No Active Work Cycle</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 mb-6 px-4">
          You must start a work cycle before logging advances.
        </p>
        <Link
          to="/cycles"
          className="flex items-center justify-center gap-2 px-6 py-3.5 bg-orange-500 text-white rounded-2xl font-bold shadow-md shadow-orange-500/20 hover:bg-orange-655 transition-colors w-full min-h-[48px]"
        >
          Go to Cycle settings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex flex-col">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          Advances & Expenses
        </h2>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
          Log cash advances, food allowances, travel, or medical support given to workers
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Advance Form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
          <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-orange-500" />
            Log Payout Entry
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Select Family */}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Select Worker Family *
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={selectedFamilyId}
                  onChange={(e) => setSelectedFamilyId(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px] appearance-none"
                  required
                >
                  <option value="">-- Click to Select Family --</option>
                  {families.map((fam) => (
                    <option key={fam.familyId} value={fam.familyId}>
                      {fam.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Category
              </label>
              <div className="relative">
                <Coins className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px] appearance-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Amount */}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Amount (₹) *
              </label>
              <div className="relative">
                <Coins className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-black text-slate-800 dark:text-white text-lg focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Notes / Remarks (Optional)
              </label>
              <div className="relative">
                <Notebook className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. advance for weekly groceries, medical support clinic"
                  rows="2"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[60px]"
                />
              </div>
            </div>

            {/* Warning indicator for over-payment */}
            {newAdvanceWarning && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex gap-2 text-amber-700 dark:text-amber-400 text-xs sm:col-span-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Warning:</strong> Adding this payout will cause the family's total advances to exceed <strong>80%</strong> of their cycle earnings.
                </span>
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              className="w-full py-3 mt-2 bg-orange-500 hover:bg-orange-655 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] flex items-center justify-center gap-2 cursor-pointer sm:col-span-2"
            >
              <Save className="w-5 h-5" />
              Save Payout Log
            </button>

          </form>
        </div>

        {/* Live Balance Helper Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
            <Layers className="w-5 h-5 text-orange-500" />
            Worker Balance Check
          </h3>

          {!selectedFamilyId ? (
            <div className="py-8 text-center text-slate-400 dark:text-slate-500">
              <User className="w-8 h-8 mx-auto border border-dashed border-slate-350 dark:border-slate-800 rounded-xl p-1 mb-3 text-slate-450" />
              <p className="text-sm font-semibold">Select a family in the dropdown to check their current balance in real time.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-450 uppercase">Worker Family</span>
                <span className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {families.find(f => f.familyId === selectedFamilyId)?.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800/80 rounded-2xl">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Total Bricks</span>
                  <span className="text-base font-extrabold text-slate-700 dark:text-slate-200 mt-1">
                    {selectedFamilyStats.totalBricks.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800/80 rounded-2xl">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Earned Amount</span>
                  <span className="text-base font-extrabold text-slate-700 dark:text-slate-200 mt-1">
                    ₹{selectedFamilyStats.totalEarned.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-800/80 rounded-2xl col-span-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Total Advances Taken</span>
                  <span className="text-base font-extrabold text-slate-700 dark:text-slate-200 mt-1 flex items-center justify-between">
                    <span>₹{selectedFamilyStats.totalAdvances.toLocaleString("en-IN")}</span>
                    <span className="text-[10px] text-slate-400 font-medium">({selectedFamilyStats.workingDays} days worked)</span>
                  </span>
                </div>
              </div>

              {/* Balance due card */}
              <div className="p-4 bg-orange-500/5 dark:bg-orange-500/2 border border-orange-500/20 rounded-2xl flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-orange-600 uppercase">Pending Balance</span>
                  <span className="text-lg font-black text-orange-500 dark:text-orange-400 mt-1">
                    ₹{selectedFamilyStats.balanceDue.toLocaleString("en-IN")}
                  </span>
                </div>
                {amount && !isNaN(Number(amount)) && Number(amount) > 0 && (
                  <div className="flex items-center gap-1.5 text-slate-400 font-bold text-xs">
                    <ArrowRight className="w-4 h-4 text-orange-500" />
                    <div className="flex flex-col">
                      <span className="text-[8px] uppercase">New Due</span>
                      <span className="text-sm text-slate-650 dark:text-slate-350">
                        ₹{(selectedFamilyStats.balanceDue - Number(amount)).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* RECENT ADVANCES LOG LIST */}
      <div className="flex flex-col gap-3 mt-4">
        <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-slate-500" />
          Recent Payout Logs
        </h3>

        {activeAdvances.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <p className="font-bold text-slate-500 dark:text-slate-400">No advances or expenses logged in this cycle yet.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                    <th className="py-4 px-5">Date</th>
                    <th className="py-4 px-4">Family Name</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4 text-right">Amount</th>
                    <th className="py-4 px-4">Notes</th>
                    <th className="py-4 px-5 text-center w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                  {activeAdvances.slice(0, 15).map((adv) => (
                    <tr key={adv.advanceId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      
                      {/* Date */}
                      <td className="py-4 px-5">
                        {new Date(adv.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      
                      {/* Family */}
                      <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                        {adv.familyName}
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 uppercase text-[10px] font-extrabold text-sky-655 dark:text-sky-400">
                        {adv.category}
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-4 text-right font-black text-rose-500 dark:text-rose-400">
                        ₹{adv.amount.toLocaleString("en-IN")}
                      </td>

                      {/* Notes */}
                      <td className="py-4 px-4 text-xs font-normal text-slate-500 dark:text-slate-400">
                        {adv.notes || "-"}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-center">
                        <button
                          onClick={() => handleDelete(adv.advanceId)}
                          className="w-8 h-8 rounded-lg bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 flex items-center justify-center transition-colors mx-auto cursor-pointer"
                          title="Delete payout log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default Advances;

import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useCycles } from "../hooks/useCycles";
import { useFamilies } from "../hooks/useFamilies";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useToast } from "../components/Toast";
import { 
  Calendar, 
  Coins, 
  Notebook, 
  Save, 
  User, 
  Flame, 
  ListPlus, 
  UserCheck, 
  AlertTriangle 
} from "lucide-react";

// Sub-component to manage quick entry lists. Keyed by date to automatically reset state
const QuickEntrySection = ({ 
  families, 
  loggedEntriesForDate, 
  activeCycle, 
  date, 
  saveQuickEntries, 
  showToast 
}) => {
  const [quickRows, setQuickRows] = useState(() => {
    return families.map((fam) => {
      const existing = loggedEntriesForDate[fam.familyId];
      return {
        familyId: fam.familyId,
        familyName: fam.name,
        brickCount: existing ? existing.brickCount.toString() : "",
        rate: existing ? existing.rate.toString() : "3.5",
        notes: existing ? existing.notes || "" : "",
        isLogged: !!existing
      };
    });
  });

  const handleQuickRowChange = (index, field, value) => {
    setQuickRows((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!activeCycle) return;

    // Filter out rows that are empty
    const entriesToSave = quickRows.filter(
      (r) => r.brickCount !== "" && !isNaN(Number(r.brickCount)) && Number(r.brickCount) > 0
    );

    if (entriesToSave.length === 0) {
      showToast("Please enter brick counts for at least one family", "warning");
      return;
    }

    try {
      await saveQuickEntries(activeCycle.cycleId, date, entriesToSave);
      showToast(`Saved entries for ${entriesToSave.length} families`, "success");
    } catch (_err) {
      showToast("Failed to save quick entries", "error");
    }
  };

  return (
    <form onSubmit={handleQuickSubmit} className="flex flex-col gap-4">
      {families.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
          <p className="font-bold text-slate-500 dark:text-slate-400">No worker families registered yet.</p>
          <Link to="/families" className="text-orange-500 font-bold hover:underline text-sm inline-block mt-2">
            Add worker family
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                  <th className="py-4 px-5">Family Name</th>
                  <th className="py-4 px-4 w-44">Bricks Made</th>
                  <th className="py-4 px-4 w-32">Rate (₹)</th>
                  <th className="py-4 px-4">Notes / Remarks</th>
                  <th className="py-4 px-4 text-center w-24">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                {quickRows.map((row, index) => (
                  <tr 
                    key={row.familyId} 
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold ${
                      row.isLogged 
                        ? "bg-orange-500/5 dark:bg-orange-500/2" 
                        : "text-slate-700 dark:text-slate-350"
                    }`}
                  >
                    {/* Name */}
                    <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">
                      {row.familyName}
                    </td>
                    
                    {/* Brick Count input */}
                    <td className="py-2 px-4">
                      <input
                        type="number"
                        value={row.brickCount}
                        onChange={(e) => handleQuickRowChange(index, "brickCount", e.target.value)}
                        placeholder="Type count"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl font-extrabold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 text-center min-h-[40px]"
                      />
                    </td>
                    
                    {/* Rate input */}
                    <td className="py-2 px-4">
                      <input
                        type="number"
                        value={row.rate}
                        onChange={(e) => handleQuickRowChange(index, "rate", e.target.value)}
                        placeholder="Rate"
                        step="0.01"
                        inputMode="decimal"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500 text-center min-h-[40px]"
                      />
                    </td>

                    {/* Notes input */}
                    <td className="py-2 px-4">
                      <input
                        type="text"
                        value={row.notes}
                        onChange={(e) => handleQuickRowChange(index, "notes", e.target.value)}
                        placeholder="e.g. Festival, Rain, Half day"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:border-orange-500 min-h-[40px]"
                      />
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 text-center select-none">
                      {row.isLogged ? (
                        <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50 rounded-full text-[10px] font-extrabold uppercase">
                          Updated
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs font-semibold">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Submit Section */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md shadow-emerald-600/10 min-h-[48px] cursor-pointer"
            >
              <Save className="w-5 h-5" />
              Save All Entries
            </button>
          </div>
        </div>
      )}
    </form>
  );
};

export const DailyEntry = () => {
  const { activeCycle } = useCycles();
  const { families } = useFamilies();
  const { brickEntries, saveEntry, saveQuickEntries } = useBrickEntries();
  const { showToast } = useToast();

  const [mode, setMode] = useState("quick"); // 'quick' | 'single'
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);

  // Single Entry Form Fields
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [brickCount, setBrickCount] = useState("");
  const [rate, setRate] = useState("3.5"); // default rate
  const [notes, setNotes] = useState("");

  // Fetch entries for the selected date to check for duplicates
  const loggedEntriesForDate = useMemo(() => {
    if (!activeCycle) return {};
    const dateEntries = brickEntries.filter(
      (e) => e.date === date && e.cycleId === activeCycle.cycleId
    );
    const map = {};
    dateEntries.forEach((e) => {
      map[e.familyId] = e;
    });
    return map;
  }, [brickEntries, date, activeCycle]);

  // Single Family Selection Helper: Auto-fill if entry exists for selected date
  const handleFamilySelect = (famId) => {
    setSelectedFamilyId(famId);
    const existing = loggedEntriesForDate[famId];
    if (existing) {
      setBrickCount(existing.brickCount.toString());
      setRate(existing.rate.toString());
      setNotes(existing.notes || "");
      showToast("Found existing entry for this family. Saving will update it.", "info");
    } else {
      setBrickCount("");
      setRate("3.5");
      setNotes("");
    }
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    if (!activeCycle) return;
    if (!selectedFamilyId) {
      showToast("Please select a worker family", "warning");
      return;
    }
    if (!brickCount || isNaN(Number(brickCount)) || Number(brickCount) <= 0) {
      showToast("Please enter a valid brick count", "warning");
      return;
    }
    if (!rate || isNaN(Number(rate)) || Number(rate) <= 0) {
      showToast("Please enter a valid rate", "warning");
      return;
    }

    const family = families.find(f => f.familyId === selectedFamilyId);

    try {
      await saveEntry(
        activeCycle.cycleId,
        selectedFamilyId,
        family.name,
        date,
        Number(brickCount),
        Number(rate),
        notes
      );
      showToast(`Logged ${brickCount} bricks for ${family.name}`, "success");
      
      // Reset form (keep date and rate)
      setSelectedFamilyId("");
      setBrickCount("");
      setNotes("");
    } catch (_err) {
      showToast("Failed to save brick entry", "error");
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
          You must start a work cycle before logging daily bricks.
        </p>
        <Link
          to="/cycles"
          className="flex items-center justify-center gap-2 px-6 py-3.5 bg-orange-500 text-white rounded-2xl font-bold shadow-md shadow-orange-500/20 hover:bg-orange-650 transition-colors w-full min-h-[48px]"
        >
          Go to Cycle settings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title & Mode Toggle */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Daily Brick Entry
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
            Log brick counts for date: <span className="text-orange-500 font-bold">{new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </p>
        </div>

        {/* Mode Toggle Button Group */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-850 w-full md:w-auto">
          <button
            onClick={() => setMode("quick")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all min-h-[40px] cursor-pointer ${
              mode === "quick" 
                ? "bg-white dark:bg-slate-900 text-orange-500 shadow-md shadow-slate-200/50 dark:shadow-none" 
                : "text-slate-500 dark:text-slate-400 hover:text-slate-850"
            }`}
          >
            <ListPlus className="w-4.5 h-4.5" />
            Quick Entry (Bulk)
          </button>
          <button
            onClick={() => setMode("single")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all min-h-[40px] cursor-pointer ${
              mode === "single" 
                ? "bg-white dark:bg-slate-900 text-orange-500 shadow-md shadow-slate-200/50 dark:shadow-none" 
                : "text-slate-500 dark:text-slate-400 hover:text-slate-850"
            }`}
          >
            <UserCheck className="w-4.5 h-4.5" />
            Single Family
          </button>
        </div>
      </div>

      {/* Date Picker (Common) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-center gap-4">
        <label className="text-sm font-extrabold text-slate-650 dark:text-slate-350 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-orange-500" />
          Select Work Date:
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px] w-full sm:w-auto text-center"
        />
      </div>

      {/* QUICK ENTRY MODE */}
      {mode === "quick" && (
        <QuickEntrySection
          key={`${date}_${families.length}_${Object.keys(loggedEntriesForDate).length}`}
          families={families}
          loggedEntriesForDate={loggedEntriesForDate}
          activeCycle={activeCycle}
          date={date}
          saveQuickEntries={saveQuickEntries}
          showToast={showToast}
        />
      )}

      {/* SINGLE ENTRY MODE */}
      {mode === "single" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm max-w-xl mx-auto w-full">
          <form onSubmit={handleSingleSubmit} className="flex flex-col gap-5">
            
            {/* Select Family */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Select Worker Family *
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={selectedFamilyId}
                  onChange={(e) => handleFamilySelect(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px] appearance-none"
                  required
                >
                  <option value="">-- Click to Select Family --</option>
                  {families.map((fam) => (
                    <option key={fam.familyId} value={fam.familyId}>
                      {fam.name} {loggedEntriesForDate[fam.familyId] ? "✔️ (Logged today)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Brick Count */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Number of Bricks Made *
              </label>
              <div className="relative">
                <Flame className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  value={brickCount}
                  onChange={(e) => setBrickCount(e.target.value)}
                  placeholder="e.g. 1500"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-black text-slate-800 dark:text-white text-lg focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Rate */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Rate per Brick (₹) *
              </label>
              <div className="relative">
                <Coins className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="e.g. 3.50"
                  step="0.01"
                  inputMode="decimal"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                  required
                />
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Notes / Remarks (Optional)
              </label>
              <div className="relative">
                <Notebook className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Rain holiday, Half day, machine breakdown"
                  rows="2"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[60px]"
                />
              </div>
            </div>

            {/* Warning indicator if duplicate */}
            {selectedFamilyId && loggedEntriesForDate[selectedFamilyId] && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex gap-2 text-amber-700 dark:text-amber-400 text-xs">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  This family already has an entry logged on this date. Saving will overwrite the count to: <strong>{brickCount || "0"} bricks</strong>.
                </span>
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              className="w-full py-3 mt-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-5 h-5" />
              Save Brick Entry
            </button>

          </form>
        </div>
      )}

    </div>
  );
};

export default DailyEntry;

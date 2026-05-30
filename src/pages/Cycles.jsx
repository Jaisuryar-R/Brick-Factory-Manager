import React, { useState, useMemo } from "react";
import { useCycles } from "../hooks/useCycles";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useAdvances } from "../hooks/useAdvances";
import { useToast } from "../components/Toast";
import { calculateCycleDays } from "../utils/calculations";
import { 
  Calendar, 
  Play, 
  StopCircle, 
  History, 
  BarChart3, 
  Check, 
  AlertTriangle,
  PlusCircle
} from "lucide-react";

export const Cycles = () => {
  const { cycles, activeCycle, startNewCycle, endCurrentCycle, loading } = useCycles();
  const { brickEntries } = useBrickEntries();
  const { advances } = useAdvances();
  const { showToast } = useToast();

  const [newCycleName, setNewCycleName] = useState("");
  const [newCycleStart, setNewCycleStart] = useState(() => new Date().toISOString().split("T")[0]);
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  
  // Calculate completed cycles
  const completedCycles = useMemo(() => {
    return cycles.filter(c => c.status === "completed");
  }, [cycles]);

  // Compute metrics for all cycles
  const cycleMetrics = useMemo(() => {
    const metrics = {};
    cycles.forEach((cycle) => {
      const cycleId = cycle.cycleId;
      const cycleEntries = brickEntries.filter(e => e.cycleId === cycleId);
      const cycleAdvances = advances.filter(a => a.cycleId === cycleId);

      const totalBricks = cycleEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
      const totalEarned = cycleEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);
      const totalAdvances = cycleAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
      const balanceDue = totalEarned - totalAdvances;
      const uniqueDays = new Set(cycleEntries.map(e => e.date)).size;
      const totalDays = calculateCycleDays(cycle.startDate, cycle.endDate);

      metrics[cycleId] = {
        totalBricks,
        totalEarned,
        totalAdvances,
        balanceDue,
        uniqueDays,
        totalDays
      };
    });
    return metrics;
  }, [cycles, brickEntries, advances]);

  const handleStartCycle = async (e) => {
    e.preventDefault();
    if (!newCycleName.trim()) {
      showToast("Please enter a cycle name", "warning");
      return;
    }

    const confirmMsg = activeCycle 
      ? "Starting a new cycle will automatically complete the current active cycle. Do you want to proceed?"
      : "Start a new work cycle now?";

    if (window.confirm(confirmMsg)) {
      try {
        await startNewCycle(newCycleName, newCycleStart);
        showToast(`Cycle "${newCycleName}" started successfully!`, "success");
        setNewCycleName("");
      } catch (err) {
        showToast("Failed to start cycle", "error");
      }
    }
  };

  const handleEndCycle = async (cycleId, name) => {
    if (window.confirm(`Are you absolutely sure you want to end the active cycle "${name}"?\n\nWorkers' brick counts and advances will be locked inside this cycle. You can start a new cycle immediately after.`)) {
      try {
        await endCurrentCycle(cycleId);
        showToast(`Cycle "${name}" has been completed.`, "success");
      } catch (err) {
        showToast("Failed to complete cycle", "error");
      }
    }
  };

  const handleToggleComparison = (cycleId) => {
    setSelectedForComparison((prev) => 
      prev.includes(cycleId) 
        ? prev.filter(id => id !== cycleId)
        : [...prev, cycleId]
    );
  };

  const compareList = useMemo(() => {
    return cycles.filter(c => selectedForComparison.includes(c.cycleId));
  }, [cycles, selectedForComparison]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 font-bold text-slate-500 dark:text-slate-400">Loading cycle data...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex flex-col">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          Cycle Management
        </h2>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
          Start, end, and compare factory production cycles
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Current Active Cycle details */}
        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
            <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-500" />
              Active Cycle
            </h3>

            {activeCycle ? (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex flex-col">
                    <span className="text-xl font-black text-slate-900 dark:text-white">
                      {activeCycle.name}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-450 mt-1">
                      Started: {new Date(activeCycle.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 rounded-full text-xs font-bold uppercase select-none">
                    Running
                  </span>
                </div>

                {/* Quick metrics inside active card */}
                {cycleMetrics[activeCycle.cycleId] && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-950/30 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-450 uppercase">Bricks Made</span>
                      <span className="text-base font-extrabold text-slate-700 dark:text-slate-350 mt-1">
                        {cycleMetrics[activeCycle.cycleId].totalBricks.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex flex-col border-l border-slate-200 dark:border-slate-800 sm:border-l-0">
                      <span className="text-[10px] font-bold text-slate-450 uppercase">Earnings</span>
                      <span className="text-base font-extrabold text-slate-700 dark:text-slate-350 mt-1">
                        ₹{cycleMetrics[activeCycle.cycleId].totalEarned.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex flex-col border-t border-slate-200 dark:border-slate-800 sm:border-t-0 sm:border-l">
                      <span className="text-[10px] font-bold text-slate-450 uppercase">Advances</span>
                      <span className="text-base font-extrabold text-slate-700 dark:text-slate-350 mt-1">
                        ₹{cycleMetrics[activeCycle.cycleId].totalAdvances.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex flex-col border-l border-slate-200 dark:border-slate-800 border-t sm:border-t-0">
                      <span className="text-[10px] font-bold text-slate-450 uppercase">Balance Due</span>
                      <span className="text-base font-black text-orange-500 dark:text-orange-400 mt-1">
                        ₹{cycleMetrics[activeCycle.cycleId].balanceDue.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => handleEndCycle(activeCycle.cycleId, activeCycle.name)}
                  className="w-full mt-2 py-3 border border-rose-200 dark:border-rose-900 bg-rose-500 hover:bg-rose-650 text-white rounded-2xl font-bold shadow-md shadow-rose-500/10 transition-colors min-h-[48px] flex items-center justify-center gap-2"
                >
                  <StopCircle className="w-5 h-5" />
                  End Work Cycle
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-6">
                <AlertTriangle className="w-10 h-10 text-amber-500 mb-3" />
                <p className="font-bold text-slate-650 dark:text-slate-350 text-sm">
                  There is currently no active cycle running.
                </p>
                <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 max-w-xs">
                  Create a new cycle using the sidebar form to resume logging.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Start New Cycle Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-orange-500" />
            Start New Cycle
          </h3>
          <form onSubmit={handleStartCycle} className="flex flex-col gap-4">
            
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Cycle Name / Label
              </label>
              <input
                type="text"
                value={newCycleName}
                onChange={(e) => setNewCycleName(e.target.value)}
                placeholder="e.g. May-June 2026"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Start Date
              </label>
              <input
                type="date"
                value={newCycleStart}
                onChange={(e) => setNewCycleStart(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[48px]"
                required
              />
            </div>

            {activeCycle && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex gap-2 text-amber-700 dark:text-amber-400 text-xs">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  Starting this will lock and complete the active cycle: <strong>{activeCycle.name}</strong>.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-md shadow-orange-500/20 active:scale-98 transition-all min-h-[48px] flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Cycle
            </button>

          </form>
        </div>

      </div>

      {/* COMPARISON AND HISTORY */}
      {completedCycles.length > 0 && (
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              Cycle History & Compare
            </h3>
            {selectedForComparison.length > 0 && (
              <button
                onClick={() => setSelectedForComparison([])}
                className="text-xs font-bold text-orange-500 hover:underline cursor-pointer"
              >
                Clear Selection ({selectedForComparison.length})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* History Table */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                      <th className="py-4 px-5 w-12 text-center">Select</th>
                      <th className="py-4 px-4">Cycle Name</th>
                      <th className="py-4 px-4">Duration</th>
                      <th className="py-4 px-4 text-center">Working Days</th>
                      <th className="py-4 px-4 text-right">Total Production</th>
                      <th className="py-4 px-4 text-right">Settlement Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                    {completedCycles.map((cycle) => {
                      const m = cycleMetrics[cycle.cycleId] || { totalBricks: 0, balanceDue: 0, uniqueDays: 0, totalDays: 0 };
                      const isChecked = selectedForComparison.includes(cycle.cycleId);
                      return (
                        <tr key={cycle.cycleId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                          {/* Checkbox */}
                          <td className="py-4 px-5 text-center">
                            <button
                              onClick={() => handleToggleComparison(cycle.cycleId)}
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                isChecked 
                                  ? "bg-orange-500 border-orange-500 text-white" 
                                  : "border-slate-300 dark:border-slate-700 hover:border-slate-450 bg-transparent"
                              }`}
                            >
                              {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                            </button>
                          </td>
                          
                          {/* Name */}
                          <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                            {cycle.name}
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {new Date(cycle.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} - {new Date(cycle.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </div>
                          </td>

                          {/* Duration */}
                          <td className="py-4 px-4">{m.totalDays} Days</td>

                          {/* Working Days */}
                          <td className="py-4 px-4 text-center">{m.uniqueDays} Days</td>

                          {/* Total Bricks */}
                          <td className="py-4 px-4 text-right font-bold text-slate-800 dark:text-white">
                            {m.totalBricks.toLocaleString("en-IN")}
                          </td>

                          {/* Balance */}
                          <td className="py-4 px-4 text-right text-orange-600 dark:text-orange-450">
                            ₹{m.balanceDue.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Comparison Side-by-Side Panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
                <BarChart3 className="w-5 h-5 text-orange-500" />
                Comparison Panel
              </h3>

              {compareList.length === 0 ? (
                <div className="py-8 text-center text-slate-400 dark:text-slate-500">
                  <Check className="w-8 h-8 mx-auto border border-dashed border-slate-350 dark:border-slate-800 rounded-xl p-1 mb-3 text-slate-450" />
                  <p className="text-sm font-semibold">Select cycles from the table to compare side-by-side.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4 divide-y divide-slate-100 dark:divide-slate-850">
                  {compareList.map((cycle) => {
                    const m = cycleMetrics[cycle.cycleId];
                    return (
                      <div key={cycle.cycleId} className="flex flex-col gap-2 pt-3 first:pt-0">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {cycle.name}
                        </span>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <div>Duration: <span className="text-slate-700 dark:text-slate-200 font-bold">{m.totalDays} Days</span></div>
                          <div>Days Worked: <span className="text-slate-700 dark:text-slate-200 font-bold">{m.uniqueDays} Days</span></div>
                          <div>Bricks: <span className="text-slate-700 dark:text-slate-200 font-bold">{m.totalBricks.toLocaleString("en-IN")}</span></div>
                          <div>Earned: <span className="text-slate-700 dark:text-slate-200 font-bold">₹{m.totalEarned.toLocaleString("en-IN")}</span></div>
                          <div>Advances: <span className="text-slate-700 dark:text-slate-200 font-bold">₹{m.totalAdvances.toLocaleString("en-IN")}</span></div>
                          <div>Due Balance: <span className="text-orange-500 font-bold">₹{m.balanceDue.toLocaleString("en-IN")}</span></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Cycles;

import { useState, useMemo } from "react";
import { useCycles } from "../hooks/useCycles";
import { useFamilies } from "../hooks/useFamilies";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useAdvances } from "../hooks/useAdvances";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../components/Toast";
import { getFamilyStats } from "../utils/calculations";
import { downloadCSV } from "../utils/exportCSV";
import { downloadPDF } from "../utils/exportPDF";
import { 
  FileText, 
  Download, 
  Filter, 
  Table
} from "lucide-react";

export const Reports = () => {
  const { user } = useAuth();
  const { cycles, activeCycle } = useCycles();
  const { families } = useFamilies();
  const { brickEntries } = useBrickEntries();
  const { advances } = useAdvances();
  const { showToast } = useToast();

  // Filters state
  const [reportType, setReportType] = useState("daily"); // 'daily' | 'family' | 'cycle' | 'settlement'
  const [selectedCycleId, setSelectedCycleId] = useState(() => activeCycle?.cycleId || cycles[0]?.cycleId || "");
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);

  const targetCycle = useMemo(() => {
    return cycles.find(c => c.cycleId === selectedCycleId);
  }, [cycles, selectedCycleId]);

  // Compile Report Data depending on Type
  const reportData = useMemo(() => {
    if (cycles.length === 0) return { headers: [], rows: [], csvData: [], pdfRows: [], notes: [] };

    const cycleId = selectedCycleId;

    if (reportType === "daily") {
      // 1. Daily Report: All families on selectedDate
      const dateEntries = brickEntries.filter(
        (e) => e.date === selectedDate && e.cycleId === cycleId
      );

      const headers = ["Family Name", "Bricks Made", "Rate (₹)", "Earned Amount", "Notes"];
      let totalBricks = 0;
      let totalEarned = 0;

      const rows = families.map((fam) => {
        const entry = dateEntries.find((e) => e.familyId === fam.familyId);
        const bricks = entry ? Number(entry.brickCount) : 0;
        const rate = entry ? Number(entry.rate) : 0;
        const earned = entry ? Number(entry.earned) : 0;
        const notes = entry ? entry.notes || "-" : "-";

        totalBricks += bricks;
        totalEarned += earned;

        return {
          familyName: fam.name,
          bricks,
          rate: rate > 0 ? `₹${rate.toFixed(2)}` : "-",
          earned: earned > 0 ? `₹${earned.toLocaleString("en-IN")}` : "-",
          notes
        };
      });

      const csvData = rows.map((r) => ({
        "Family Name": r.familyName,
        "Date": selectedDate,
        "Bricks Made": r.bricks,
        "Rate (Rs)": r.rate.replace("₹", ""),
        "Earned (Rs)": r.earned.replace("₹", "").replace(/,/g, ""),
        "Notes": r.notes
      }));

      const pdfRows = rows.map((r) => [
        r.familyName,
        r.bricks.toLocaleString("en-IN"),
        r.rate,
        r.earned,
        r.notes
      ]);

      const notes = [
        `TOTAL BRICKS: ${totalBricks.toLocaleString("en-IN")}`,
        `TOTAL EARNED: ₹${totalEarned.toLocaleString("en-IN")}`
      ];

      return { headers, rows, csvData, pdfRows, notes, totals: { totalBricks, totalEarned } };
    }

    if (reportType === "family") {
      // 2. Family Passbook Report: selectFamilyId within selectedCycleId
      if (!selectedFamilyId) {
        return { headers: [], rows: [], csvData: [], pdfRows: [], notes: [] };
      }

      const fEntries = brickEntries.filter(
        (e) => e.familyId === selectedFamilyId && e.cycleId === cycleId
      );
      const fAdvances = advances.filter(
        (a) => a.familyId === selectedFamilyId && a.cycleId === cycleId
      );

      // Merge and sort chronologically
      const allEvents = [];
      fEntries.forEach((e) => {
        allEvents.push({
          date: e.date,
          bricks: Number(e.brickCount),
          rate: Number(e.rate),
          earned: Number(e.earned),
          advance: 0,
          expense: 0,
          notes: e.notes || "-"
        });
      });

      fAdvances.forEach((a) => {
        allEvents.push({
          date: a.date,
          bricks: 0,
          rate: 0,
          earned: 0,
          advance: a.category === "advance" ? Number(a.amount) : 0,
          expense: a.category !== "advance" ? Number(a.amount) : 0,
          notes: `${a.category.toUpperCase()}: ${a.notes || "-"}`
        });
      });

      allEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

      let runningBalance = 0;
      let totalBricks = 0;
      let totalEarned = 0;
      let totalAdvances = 0;
      let totalExpenses = 0;

      const rows = allEvents.map((ev) => {
        runningBalance += ev.earned - ev.advance - ev.expense;
        totalBricks += ev.bricks;
        totalEarned += ev.earned;
        totalAdvances += ev.advance;
        totalExpenses += ev.expense;

        return {
          date: ev.date,
          bricks: ev.bricks > 0 ? ev.bricks : "-",
          rate: ev.rate > 0 ? `₹${ev.rate.toFixed(2)}` : "-",
          earned: ev.earned > 0 ? `₹${ev.earned.toLocaleString("en-IN")}` : "-",
          advance: ev.advance > 0 ? `₹${ev.advance.toLocaleString("en-IN")}` : "-",
          expense: ev.expense > 0 ? `₹${ev.expense.toLocaleString("en-IN")}` : "-",
          notes: ev.notes,
          balance: `₹${runningBalance.toLocaleString("en-IN")}`
        };
      });

      const headers = ["Date", "Bricks Made", "Rate", "Earned", "Advance", "Expense", "Notes", "Balance"];

      const csvData = rows.map((r) => ({
        "Date": r.date,
        "Bricks Made": r.bricks,
        "Rate (Rs)": r.rate.replace("₹", ""),
        "Earned (Rs)": r.earned.replace("₹", "").replace(/,/g, ""),
        "Advance (Rs)": r.advance.replace("₹", "").replace(/,/g, ""),
        "Expense (Rs)": r.expense.replace("₹", "").replace(/,/g, ""),
        "Notes": r.notes,
        "Running Balance (Rs)": r.balance.replace("₹", "").replace(/,/g, "")
      }));

      const pdfRows = rows.map((r) => [
        r.date,
        r.bricks.toLocaleString("en-IN"),
        r.rate,
        r.earned,
        r.advance,
        r.expense,
        r.notes,
        r.balance
      ]);

      const notes = [
        `TOTAL BRICKS: ${totalBricks.toLocaleString("en-IN")}`,
        `TOTAL EARNED: ₹${totalEarned.toLocaleString("en-IN")}`,
        `TOTAL ADVANCES: ₹${totalAdvances.toLocaleString("en-IN")}`,
        `TOTAL EXPENSES: ₹${totalExpenses.toLocaleString("en-IN")}`,
        `BALANCE DUE: ₹${runningBalance.toLocaleString("en-IN")}`
      ];

      return { headers, rows, csvData, pdfRows, notes, totals: { totalBricks, totalEarned, totalAdvances, totalExpenses, balanceDue: runningBalance } };
    }

    if (reportType === "cycle") {
      // 3. Cycle Report: Summary of all families for cycleId
      const headers = ["Family Name", "Total Bricks", "Total Earned", "Total Advances", "Balance Due", "Days Worked"];
      
      let totalBricks = 0;
      let totalEarned = 0;
      let totalAdvances = 0;
      let balanceDueSum = 0;

      const rows = families.map((fam) => {
        const stats = getFamilyStats(fam.familyId, cycleId, brickEntries, advances);
        
        totalBricks += stats.totalBricks;
        totalEarned += stats.totalEarned;
        totalAdvances += stats.totalAdvances;
        balanceDueSum += stats.balanceDue;

        return {
          familyName: fam.name,
          bricks: stats.totalBricks,
          earned: `₹${stats.totalEarned.toLocaleString("en-IN")}`,
          advances: `₹${stats.totalAdvances.toLocaleString("en-IN")}`,
          balanceDue: `₹${stats.balanceDue.toLocaleString("en-IN")}`,
          workingDays: stats.workingDays
        };
      });

      const csvData = rows.map((r) => ({
        "Family Name": r.familyName,
        "Total Bricks": r.bricks,
        "Total Earned (Rs)": r.earned.replace("₹", "").replace(/,/g, ""),
        "Total Advances (Rs)": r.advances.replace("₹", "").replace(/,/g, ""),
        "Balance Due (Rs)": r.balanceDue.replace("₹", "").replace(/,/g, ""),
        "Days Worked": r.workingDays
      }));

      const pdfRows = rows.map((r) => [
        r.familyName,
        r.bricks.toLocaleString("en-IN"),
        r.earned,
        r.advances,
        r.balanceDue,
        r.workingDays.toString()
      ]);

      const notes = [
        `TOTAL BRICKS THIS CYCLE: ${totalBricks.toLocaleString("en-IN")}`,
        `TOTAL EARNED: ₹${totalEarned.toLocaleString("en-IN")}`,
        `TOTAL ADVANCES: ₹${totalAdvances.toLocaleString("en-IN")}`,
        `TOTAL PENDING BALANCE DUE: ₹${balanceDueSum.toLocaleString("en-IN")}`
      ];

      return { headers, rows, csvData, pdfRows, notes, totals: { totalBricks, totalEarned, totalAdvances, balanceDue: balanceDueSum } };
    }

    // 4. Settlement Report: Balance due per family
    const headers = ["Family Name", "Phone", "Total Earned", "Advances Taken", "Net Balance Due"];
    
    let totalEarnedSum = 0;
    let totalAdvancesSum = 0;
    let balanceDueSum = 0;

    const rows = families.map((fam) => {
      const stats = getFamilyStats(fam.familyId, cycleId, brickEntries, advances);

      totalEarnedSum += stats.totalEarned;
      totalAdvancesSum += stats.totalAdvances;
      balanceDueSum += stats.balanceDue;

      return {
        familyName: fam.name,
        phone: fam.phone || "-",
        earned: `₹${stats.totalEarned.toLocaleString("en-IN")}`,
        advances: `₹${stats.totalAdvances.toLocaleString("en-IN")}`,
        balanceDue: `₹${stats.balanceDue.toLocaleString("en-IN")}`
      };
    });

    const csvData = rows.map((r) => ({
      "Family Name": r.familyName,
      "Phone": r.phone,
      "Total Earned (Rs)": r.earned.replace("₹", "").replace(/,/g, ""),
      "Total Advances (Rs)": r.advances.replace("₹", "").replace(/,/g, ""),
      "Net Balance Due (Rs)": r.balanceDue.replace("₹", "").replace(/,/g, "")
    }));

    const pdfRows = rows.map((r) => [
      r.familyName,
      r.phone,
      r.earned,
      r.advances,
      r.balanceDue
    ]);

    const notes = [
      `TOTAL EARNED IN CYCLE: ₹${totalEarnedSum.toLocaleString("en-IN")}`,
      `TOTAL ADVANCES TAKEN: ₹${totalAdvancesSum.toLocaleString("en-IN")}`,
      `TOTAL PENDING BALANCES DUE: ₹${balanceDueSum.toLocaleString("en-IN")}`
    ];

    return { headers, rows, csvData, pdfRows, notes, totals: { totalEarned: totalEarnedSum, totalAdvances: totalAdvancesSum, balanceDue: balanceDueSum } };

  }, [reportType, selectedCycleId, selectedFamilyId, selectedDate, cycles, families, brickEntries, advances]);

  const handleExportCSV = () => {
    const filename = `${reportType}_report`;
    downloadCSV(reportData.csvData, filename);
    showToast("CSV report downloaded!", "success");
  };

  const handleExportPDF = () => {
    const filename = `${reportType}_report`;
    const cycleName = targetCycle ? targetCycle.name : "Active Cycle";
    const reportTitle = `${reportType.toUpperCase()} REPORT - Cycle: ${cycleName}`;
    
    downloadPDF({
      title: reportTitle,
      headers: reportData.headers,
      rows: reportData.pdfRows,
      filename,
      factoryName: user?.factoryName,
      notes: reportData.notes
    });
    showToast("PDF report downloaded!", "success");
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Title */}
      <div className="flex flex-col">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          Reports & Downloads
        </h2>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
          Generate, preview, and download worker ledger balances, daily production sheets, and settlement reports
        </p>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-5">
        <h3 className="text-base font-bold text-slate-850 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
          <Filter className="w-5 h-5 text-orange-500" />
          Report Configurations
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Report Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-450 uppercase">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
            >
              <option value="daily">Daily Production Report</option>
              <option value="family">Family Passbook History</option>
              <option value="cycle">Full Cycle Summary</option>
              <option value="settlement">Settlement Balance Sheets</option>
            </select>
          </div>

          {/* Cycle Filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-450 uppercase">Work Cycle</label>
            <select
              value={selectedCycleId}
              onChange={(e) => setSelectedCycleId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
            >
              {cycles.map((c) => (
                <option key={c.cycleId} value={c.cycleId}>
                  {c.name} {c.status === "active" ? "(ACTIVE)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Conditional filter inputs */}
          {reportType === "daily" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-450 uppercase">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px] text-center"
              />
            </div>
          )}

          {reportType === "family" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-450 uppercase">Select Family</label>
              <select
                value={selectedFamilyId}
                onChange={(e) => setSelectedFamilyId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-slate-800 dark:text-white focus:outline-none focus:border-orange-500 min-h-[44px]"
                required
              >
                <option value="">-- Choose Family --</option>
                {families.map((f) => (
                  <option key={f.familyId} value={f.familyId}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}

        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mt-2 border-t border-slate-100 dark:border-slate-850 pt-4 justify-end">
          <button
            onClick={handleExportCSV}
            disabled={reportData.rows.length === 0}
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-750 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all disabled:opacity-50 min-h-[44px] cursor-pointer"
          >
            <Download className="w-4.5 h-4.5" />
            Download CSV
          </button>
          <button
            onClick={handleExportPDF}
            disabled={reportData.rows.length === 0}
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-orange-500 hover:bg-orange-655 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-500/10 transition-all disabled:opacity-50 min-h-[44px] cursor-pointer"
          >
            <FileText className="w-4.5 h-4.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* REPORT PREVIEW */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase flex items-center gap-2">
          <Table className="w-4 h-4" />
          On-Screen Report Preview
        </h3>

        {reportData.rows.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <p className="font-bold text-slate-500 dark:text-slate-400">No report preview data available.</p>
            <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">
              {reportType === "family" && !selectedFamilyId 
                ? "Select a worker family in the filters dropdown to load their passbook history." 
                : "No log details matching the selected filters were found."}
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                    {reportData.headers.map((h, idx) => (
                      <th key={idx} className={`py-4 px-5 ${
                        h.includes("Earned") || h.includes("Advance") || h.includes("Expense") || h.includes("Balance") || h.includes("Due") 
                          ? "text-right" 
                          : h === "Bricks Made" || h === "Rate" || h === "Days Worked"
                          ? "text-center"
                          : ""
                      }`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                  {reportType === "daily" && reportData.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">{row.familyName}</td>
                      <td className="py-4 px-4 text-center">{row.bricks.toLocaleString("en-IN")}</td>
                      <td className="py-4 px-4 text-center">{row.rate}</td>
                      <td className="py-4 px-4 text-right text-emerald-600 dark:text-emerald-450">{row.earned}</td>
                      <td className="py-4 px-5 text-xs font-normal text-slate-450">{row.notes}</td>
                    </tr>
                  ))}

                  {reportType === "family" && reportData.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">{new Date(row.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td className="py-4 px-4 text-center">{row.bricks.toLocaleString("en-IN")}</td>
                      <td className="py-4 px-4 text-center">{row.rate}</td>
                      <td className="py-4 px-4 text-right text-emerald-600 dark:text-emerald-450">{row.earned}</td>
                      <td className="py-4 px-4 text-right text-sky-600 dark:text-sky-400">{row.advance}</td>
                      <td className="py-4 px-4 text-right text-rose-500 dark:text-rose-450">{row.expense}</td>
                      <td className="py-4 px-4 text-xs font-normal text-slate-450 truncate max-w-xs">{row.notes}</td>
                      <td className="py-4 px-5 text-right font-black text-slate-900 dark:text-white">{row.balance}</td>
                    </tr>
                  ))}

                  {reportType === "cycle" && reportData.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">{row.familyName}</td>
                      <td className="py-4 px-4 text-center">{row.bricks.toLocaleString("en-IN")}</td>
                      <td className="py-4 px-4 text-right text-emerald-600 dark:text-emerald-450">{row.earned}</td>
                      <td className="py-4 px-4 text-right text-sky-600 dark:text-sky-400">{row.advances}</td>
                      <td className="py-4 px-4 text-right text-orange-600 dark:text-orange-450 font-black">{row.balanceDue}</td>
                      <td className="py-4 px-5 text-center">{row.workingDays}</td>
                    </tr>
                  ))}

                  {reportType === "settlement" && reportData.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">{row.familyName}</td>
                      <td className="py-4 px-4 font-normal text-slate-450">{row.phone}</td>
                      <td className="py-4 px-4 text-right text-emerald-600 dark:text-emerald-450">{row.earned}</td>
                      <td className="py-4 px-4 text-right text-sky-600 dark:text-sky-400">{row.advances}</td>
                      <td className="py-4 px-5 text-right text-orange-600 dark:text-orange-450 font-black">{row.balanceDue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section in Preview Footer */}
            {reportData.totals && (
              <div className="bg-slate-50 dark:bg-slate-950 p-5 border-t border-slate-200 dark:border-slate-800 text-sm font-extrabold text-slate-850 dark:text-white select-none grid grid-cols-2 sm:grid-cols-4 gap-4">
                {reportType === "daily" && (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Bricks</span>
                      <span className="text-lg text-slate-800 dark:text-white font-extrabold mt-0.5">{reportData.totals.totalBricks.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Earned</span>
                      <span className="text-lg text-emerald-600 dark:text-emerald-400 font-extrabold mt-0.5">₹{reportData.totals.totalEarned.toLocaleString("en-IN")}</span>
                    </div>
                  </>
                )}

                {reportType === "family" && (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Bricks</span>
                      <span className="text-lg text-slate-850 dark:text-white font-extrabold mt-0.5">{reportData.totals.totalBricks.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Earned</span>
                      <span className="text-lg text-emerald-600 dark:text-emerald-450 font-extrabold mt-0.5">₹{reportData.totals.totalEarned.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Advances Given</span>
                      <span className="text-lg text-sky-600 dark:text-sky-400 font-extrabold mt-0.5">₹{reportData.totals.totalAdvances.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Pending Balance</span>
                      <span className="text-lg text-orange-500 font-black mt-0.5">₹{reportData.totals.balanceDue.toLocaleString("en-IN")}</span>
                    </div>
                  </>
                )}

                {reportType === "cycle" && (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Cycle Bricks</span>
                      <span className="text-lg text-slate-850 dark:text-white font-extrabold mt-0.5">{reportData.totals.totalBricks.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Cycle Earnings</span>
                      <span className="text-lg text-emerald-600 dark:text-emerald-450 font-extrabold mt-0.5">₹{reportData.totals.totalEarned.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Cycle Advances</span>
                      <span className="text-lg text-sky-600 dark:text-sky-450 font-extrabold mt-0.5">₹{reportData.totals.totalAdvances.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Net Payouts Due</span>
                      <span className="text-lg text-orange-500 font-black mt-0.5">₹{reportData.totals.balanceDue.toLocaleString("en-IN")}</span>
                    </div>
                  </>
                )}

                {reportType === "settlement" && (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Earnings</span>
                      <span className="text-base font-extrabold mt-0.5">₹{reportData.totals.totalEarned.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Payouts Given</span>
                      <span className="text-base font-extrabold mt-0.5">₹{reportData.totals.totalAdvances.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex flex-col col-span-2">
                      <span className="text-[10px] text-orange-600 font-bold uppercase">Total Settlement Balance Due</span>
                      <span className="text-xl text-orange-500 font-black mt-0.5">₹{reportData.totals.balanceDue.toLocaleString("en-IN")}</span>
                    </div>
                  </>
                )}
              </div>
            )}

          </div>
        )}
      </div>

    </div>
  );
};

export default Reports;

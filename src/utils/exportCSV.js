import Papa from "papaparse";

/**
 * Downloads data as a CSV file.
 * @param {Array<Object>} data - Array of objects to export
 * @param {string} filename - Filename without extension
 */
export const downloadCSV = (data, filename) => {
  if (!data || !data.length) {
    console.warn("No data available for CSV export.");
    return;
  }
  
  const csv = Papa.unparse(data);
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" }); // include UTF-8 BOM for Excel
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

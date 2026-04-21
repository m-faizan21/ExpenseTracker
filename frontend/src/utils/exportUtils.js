import * as XLSX from 'xlsx';

export const exportToExcel = (data, fileName = "transactions") => {
    if(!data || data.length === 0) {
        alert("No data to export");
        return;
    }

    try {
       const worksheet = XLSX.utils.json_to_sheet(data);
    //    create a workbook // 
        const workbook = XLSX.utils.book_new();
    //    add the worksheet to the workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

        // generate a Excel file and trigger a download
        XLSX.writeFile(workbook, `${fileName}.xlsx`,{
            bookType: "xlsx",
            type: "array"
        });

    } 
    
    catch (error) {
        console.error("Error exporting to Excel:", error);
        alert("Error exporting to Excel");

    }
}
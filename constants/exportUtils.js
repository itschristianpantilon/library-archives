import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

/**
 * Export library data to Excel file
 * @param {Array} data - Array of library items from database
 * @returns {Promise<void>}
 */
export const exportToExcel = async (data) => {
  try {
    if (!data || data.length === 0) {
      Alert.alert("No Data", "There is no data to export.");
      return;
    }

    // Prepare data for Excel - format the data nicely
    const excelData = data.map((item, index) => ({
      "No.": index + 1,
      "Title": item.title || "",
      "Author": item.author || "",
      "Publisher": item.publisher || "",
      "Year Published": item.yearPublished || "",
      "Category": item.type || "",
      "Upload Date": item.uploadDate || "",
    }));

    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // Convert data to worksheet
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths for better readability
    ws['!cols'] = [
      { wch: 5 },   // No.
      { wch: 40 },  // Title
      { wch: 25 },  // Author
      { wch: 25 },  // Publisher
      { wch: 15 },  // Year Published
      { wch: 12 },  // Category
      { wch: 15 },  // Upload Date
    ];

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Library Archive");

    // Generate Excel file (XLSX format)
    const wbout = XLSX.write(wb, {
      type: "base64",
      bookType: "xlsx",
    });

    // Create filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    const fileName = `Library_Archive_${currentDate}.xlsx`;
    const fileUri = FileSystem.documentDirectory + fileName;

    // Write file to device
    await FileSystem.writeAsStringAsync(fileUri, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Export Library Data",
        UTI: "com.microsoft.excel.xlsx",
      });

      Alert.alert(
        "Export Successful",
        `Exported ${data.length} items to ${fileName}`
      );
    } else {
      Alert.alert("Export Complete", `File saved to: ${fileUri}`);
    }
  } catch (error) {
    console.error("Export to Excel error:", error);
    Alert.alert("Export Failed", "Could not export data to Excel: " + error.message);
  }
};

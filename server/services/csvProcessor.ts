import Papa from "papaparse";
import { type CSVUploadData, csvUploadSchema } from "@shared/schema";

export interface ProcessedCSVData {
  valid: boolean;
  data: CSVUploadData['data'];
  errors: string[];
  summary: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
    dateRange: {
      start: string;
      end: string;
    };
  };
}

export function processCSVFile(csvContent: string): ProcessedCSVData {
  const errors: string[] = [];
  const validData: CSVUploadData['data'] = [];
  
  try {
    const parseResult = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      transform: (value: any, field: any) => {
        // Convert numeric fields
        if (['tank_level', 'ph_value', 'water_used', 'water_saved'].includes(field)) {
          const num = parseFloat(value);
          return isNaN(num) ? value : num;
        }
        return value;
      }
    });

    if (parseResult.errors.length > 0) {
      errors.push(...parseResult.errors.map(err => `Row ${err.row}: ${err.message}`));
    }

    const expectedFields = ['date', 'tank_level', 'ph_value', 'water_used', 'water_saved'];
    const csvFields = parseResult.meta.fields || [];
    
    // Check for required fields
    const missingFields = expectedFields.filter(field => !csvFields.includes(field));
    if (missingFields.length > 0) {
      errors.push(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate each row
    parseResult.data.forEach((row: any, index: number) => {
      try {
        // Basic validation
        if (!row.date) {
          errors.push(`Row ${index + 1}: Missing date`);
          return;
        }

        // Validate date format
        const dateObj = new Date(row.date);
        if (isNaN(dateObj.getTime())) {
          errors.push(`Row ${index + 1}: Invalid date format`);
          return;
        }

        // Validate numeric fields
        const numericFields = ['tank_level', 'ph_value', 'water_used', 'water_saved'];
        for (const field of numericFields) {
          const value = row[field];
          if (typeof value !== 'number' || isNaN(value)) {
            errors.push(`Row ${index + 1}: Invalid ${field} value`);
            return;
          }
        }

        // Validate ranges
        if (row.tank_level < 0 || row.tank_level > 80) {
          errors.push(`Row ${index + 1}: Tank level must be between 0-80L`);
          return;
        }

        if (row.ph_value < 0 || row.ph_value > 14) {
          errors.push(`Row ${index + 1}: pH value must be between 0-14`);
          return;
        }

        if (row.water_used < 0 || row.water_saved < 0) {
          errors.push(`Row ${index + 1}: Water values cannot be negative`);
          return;
        }

        // If all validations pass, add to valid data
        validData.push({
          date: row.date,
          tank_level: row.tank_level,
          ph_value: row.ph_value,
          water_used: row.water_used,
          water_saved: row.water_saved,
        });
      } catch (error) {
        errors.push(`Row ${index + 1}: Validation error - ${error}`);
      }
    });

    // Generate summary
    const dates = validData.map(d => d.date).sort();
    const summary = {
      totalRows: parseResult.data.length,
      validRows: validData.length,
      invalidRows: parseResult.data.length - validData.length,
      dateRange: {
        start: dates[0] || '',
        end: dates[dates.length - 1] || '',
      }
    };

    return {
      valid: errors.length === 0 && validData.length > 0,
      data: validData,
      errors,
      summary
    };

  } catch (error) {
    return {
      valid: false,
      data: [],
      errors: [`Failed to parse CSV file: ${error}`],
      summary: {
        totalRows: 0,
        validRows: 0,
        invalidRows: 0,
        dateRange: { start: '', end: '' }
      }
    };
  }
}

export function validateCSVStructure(csvContent: string): { valid: boolean; errors: string[] } {
  const lines = csvContent.split('\n');
  if (lines.length < 2) {
    return { valid: false, errors: ['CSV file must have at least a header row and one data row'] };
  }

  const header = lines[0].toLowerCase();
  const requiredFields = ['date', 'tank_level', 'ph_value', 'water_used', 'water_saved'];
  const missingFields = requiredFields.filter(field => !header.includes(field));

  if (missingFields.length > 0) {
    return { 
      valid: false, 
      errors: [`Missing required columns: ${missingFields.join(', ')}`] 
    };
  }

  return { valid: true, errors: [] };
}

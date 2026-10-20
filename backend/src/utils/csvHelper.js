/**
 * CSV helper with RFC 4180 compliance and Spreadsheet Formula Injection (CSV Injection) protection
 */

// Formula injection prefix characters that spreadsheet programs could execute as formulas
const FORMULA_INJECTION_CHARS = ['=', '+', '-', '@', '\t', '\r', '%'];

/**
 * Sanitize an individual field value for CSV:
 * 1. Stringify null / undefined / objects
 * 2. Neutralize CSV injection by prefixing with a single quote
 * 3. Escape internal double quotes by doubling them
 * 4. Wrap with double quotes if contains commas, quotes, newlines, or leading quote
 */
export const sanitizeCsvField = (value) => {
  if (value === null || value === undefined) {
    return '""';
  }

  let str = String(value);

  // If the string starts with any formula indicator, prefix with a single quote (')
  if (str.length > 0 && FORMULA_INJECTION_CHARS.includes(str.charAt(0))) {
    str = `'${str}`;
  }

  // Escape any existing double quotes by doubling them (" -> "")
  const escaped = str.replace(/"/g, '""');

  // Wrap field in double quotes
  return `"${escaped}"`;
};

/**
 * Convert an array of row objects into RFC 4180 CSV string
 * @param {Array<{ key: string, label: string }>} columns
 * @param {Array<Object>} rows
 * @returns {string} CSV text
 */
export const generateCsv = (columns, rows) => {
  // UTF-8 BOM so Excel opens UTF-8 encoded text correctly
  const BOM = '\uFEFF';

  // Header row
  const headerLine = columns.map(col => sanitizeCsvField(col.label)).join(',');

  // Data rows
  const dataLines = rows.map(row => {
    return columns.map(col => {
      const val = row[col.key];
      return sanitizeCsvField(val);
    }).join(',');
  });

  return BOM + [headerLine, ...dataLines].join('\r\n');
};

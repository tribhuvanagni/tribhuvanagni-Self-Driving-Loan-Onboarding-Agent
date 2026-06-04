// All mock data is hardcoded here. No external calls, no database.
// Identifiers are matched case-insensitively against both PAN and GSTIN.

export const MOCK_OTP = '123456';

export const mockCustomers = [
  {
    pan: 'ABCDE1234F',
    gstin: '36ABCDE1234F1Z5',
    businessName: 'Sri Venkateswara Traders',
    entityType: 'Proprietorship',
    registrationDate: '14 Aug 2017',
    registeredAddress: '12-3-456, Balanagar, Hyderabad, Telangana 500037',
    signatoryName: 'Ramesh Kumar',
    email: 'ramesh@svtraders.in',
    mobile: '9876543210',
    mobileMasked: '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022210',
    gstTurnover: '1,85,00,000',
    itrTurnover: '1,85,00,000',
    itrNetProfit: '14,20,000',
    bankName: 'HDFC Bank',
    accountNumber: '\u2022\u2022\u2022\u20224321',
    ifsc: 'HDFC0001234',
    accountHolderName: 'Sri Venkateswara Traders',
    averageMonthlyBalance: '6,40,000',
  },
  {
    pan: 'PQRST5678K',
    gstin: '27PQRST5678K1Z3',
    businessName: 'Maruti Distributors',
    entityType: 'Partnership',
    registrationDate: '02 Jan 2019',
    registeredAddress: 'Shop 4, MG Road, Pune, Maharashtra 411001',
    signatoryName: 'Anil Deshmukh',
    email: 'accounts@marutidist.in',
    mobile: '9123456780',
    mobileMasked: '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022780',
    gstTurnover: '2,40,00,000',
    itrTurnover: '1,95,00,000',
    itrNetProfit: '9,80,000',
    bankName: 'ICICI Bank',
    accountNumber: '\u2022\u2022\u2022\u20228765',
    ifsc: 'ICIC0000456',
    accountHolderName: 'Anil Deshmukh',
    averageMonthlyBalance: '3,10,000',
  },
];

// Lookup by PAN or GSTIN, case-insensitive, trimmed.
export function findCustomer(identifier) {
  const id = identifier.trim().toUpperCase();
  return mockCustomers.find(
    (c) => c.pan.toUpperCase() === id || c.gstin.toUpperCase() === id
  ) || null;
}

// Parse a turnover string like "1,85,00,000" into a plain number.
export function parseTurnover(str) {
  return parseInt(str.replace(/,/g, ''), 10);
}

// The gap threshold for flagging a turnover mismatch: ₹10,00,000
export const TURNOVER_FLAG_THRESHOLD = 1000000;

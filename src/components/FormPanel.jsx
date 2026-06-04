import FormField from './FormField.jsx';

const FIELD_DEFS = [
  { key: 'businessName',          label: 'Business Name' },
  { key: 'entityType',            label: 'Entity Type' },
  { key: 'pan',                   label: 'PAN' },
  { key: 'gstin',                 label: 'GSTIN' },
  { key: 'registrationDate',      label: 'Registration Date' },
  { key: 'registeredAddress',     label: 'Registered Address', multiline: true },
  { key: 'signatoryName',         label: 'Proprietor / Signatory Name' },
  { key: 'mobile',                label: 'Mobile' },
  { key: 'email',                 label: 'Email' },
  { key: 'gstTurnover',           label: 'GST Annual Turnover' },
  { key: 'itrTurnover',           label: 'ITR Turnover' },
  { key: 'itrNetProfit',          label: 'ITR Net Profit' },
  { key: 'bankName',              label: 'Bank Name' },
  { key: 'accountNumber',         label: 'Account Number' },
  { key: 'ifsc',                  label: 'IFSC' },
  { key: 'accountHolderName',     label: 'Account Holder Name' },
  { key: 'averageMonthlyBalance', label: 'Average Monthly Balance' },
  { key: 'loanAmountRequested',   label: 'Loan Amount Requested' },
  { key: 'loanPurpose',           label: 'Loan Purpose / Existing Obligations', multiline: true },
];

export default function FormPanel({ form, onFieldEdit }) {
  return (
    <section className="form-panel" aria-label="Live loan application form">
      <div className="form-panel-header">
        <h1 className="form-panel-title">Loan Application</h1>
        <p className="form-panel-subtitle">Fields populate as the agent works. Click any field to edit.</p>
      </div>
      <div className="form-fields">
        {FIELD_DEFS.map((def) => (
          <FormField
            key={def.key}
            fieldKey={def.key}
            label={def.label}
            field={form[def.key]}
            multiline={def.multiline}
            onEdit={onFieldEdit}
          />
        ))}
      </div>
    </section>
  );
}

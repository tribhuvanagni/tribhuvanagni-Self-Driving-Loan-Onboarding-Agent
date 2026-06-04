// agentEngine.js — pure  state machine, no side effects.
//
// processEvent(state, event) returns:
//   { messages, formUpdates, nextStep }
//
// messages    : array of { id, role: 'agent'|'user', text }
// formUpdates : partial form object — only the fields that change this step
// nextStep    : the step key to transition to
//
// The caller is responsible for appending messages, merging formUpdates,
// setting isTyping, and scheduling the async delay. This function is pure.

import {
  findCustomer,
  MOCK_OTP,
  parseTurnover,
  TURNOVER_FLAG_THRESHOLD,
} from '../data/mockData.js';

let _msgId = 1;
function msg(role, text) {
  return { id: _msgId++, role, text };
}

// Initial state exported so App.jsx can seed the reducer correctly.
export function getInitialState() {
  return {
    step: 'START',
    messages: [],
    form: buildEmptyForm(),
    isTyping: false,
    // The matched customer is stored here during the flow so later steps can read it.
    customer: null,
    // Track whether GST consent was given, for the ITR cross-check.
    gstConsentGiven: false,
  };
}

function buildEmptyForm() {
  return {
    businessName:          { value: '', status: 'empty' },
    entityType:            { value: '', status: 'empty' },
    pan:                   { value: '', status: 'empty' },
    gstin:                 { value: '', status: 'empty' },
    registrationDate:      { value: '', status: 'empty' },
    registeredAddress:     { value: '', status: 'empty' },
    signatoryName:         { value: '', status: 'empty' },
    mobile:                { value: '', status: 'empty', verified: false },
    email:                 { value: '', status: 'empty' },
    gstTurnover:           { value: '', status: 'empty' },
    itrTurnover:           { value: '', status: 'empty' },
    itrNetProfit:          { value: '', status: 'empty' },
    bankName:              { value: '', status: 'empty' },
    accountNumber:         { value: '', status: 'empty' },
    ifsc:                  { value: '', status: 'empty' },
    accountHolderName:     { value: '', status: 'empty' },
    averageMonthlyBalance: { value: '', status: 'empty' },
    loanAmountRequested:   { value: '', status: 'empty' },
    loanPurpose:           { value: '', status: 'empty' },
  };
}

// Format a number as Indian Rupee string.
function formatINR(n) {
  return n.toLocaleString('en-IN');
}

// ─── Main entry point ────────────────────────────────────────────────────────

// processEvent is called AFTER the typing delay — it produces the agent's reply.
// The caller already appended the user's message before invoking this.
export function processEvent(state, event) {
  const { step } = state;

  if (step === 'START') {
    return handleStart(state, event);
  }
  if (step === 'AWAIT_IDENTIFIER') {
    return handleIdentifier(state, event);
  }
  if (step === 'AWAIT_MANUAL_NAME') {
    return handleManualName(state, event);
  }
  if (step === 'AWAIT_GST_CONSENT') {
    return handleGstConsent(state, event);
  }
  if (step === 'AWAIT_OTP') {
    return handleOtp(state, event);
  }
  if (step === 'AWAIT_ITR') {
    return handleItr(state, event);
  }
  if (step === 'AWAIT_BANK') {
    return handleBank(state, event);
  }
  if (step === 'AWAIT_LOAN_AMOUNT') {
    return handleLoanAmount(state, event);
  }
  if (step === 'AWAIT_PURPOSE') {
    return handlePurpose(state, event);
  }

  // Should not be reached.
  return { messages: [], formUpdates: {}, nextStep: step, customerUpdate: null, gstConsentUpdate: null };
}

// ─── Step handlers ───────────────────────────────────────────────────────────

function handleStart(state, _event) {
  return {
    messages: [
      msg(
        'agent',
        'Hello! I\'m the Neenv onboarding agent. I\'ll help fill your loan application — you just review and verify.'
      ),
      msg(
        'agent',
        'To start, please enter a PAN or GSTIN. You can try the sample IDs listed in the README:\n• ABCDE1234F (or 36ABCDE1234F1Z5)\n• PQRST5678K (or 27PQRST5678K1Z3)\n• ZZZZZ0000Z (no-data demo)'
      ),
    ],
    formUpdates: {},
    nextStep: 'AWAIT_IDENTIFIER',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

function handleIdentifier(state, event) {
  const input = event.value;
  const customer = findCustomer(input);

  if (!customer) {
    // No data — mark all fetchable fields as not-available.
    return {
      messages: [
        msg('agent', `I searched our registry but could not find any record for "${input}". I won't guess — blank is better than wrong in a loan application.`),
        msg('agent', 'I\'ve marked all registry fields as Not available. To continue, please type the Business Name manually. Everything else will stay as Not available.'),
      ],
      formUpdates: {
        businessName:      { value: '', status: 'empty' },
        entityType:        { value: 'Not available', status: 'not-available' },
        pan:               { value: 'Not available', status: 'not-available' },
        gstin:             { value: 'Not available', status: 'not-available' },
        registrationDate:  { value: 'Not available', status: 'not-available' },
        registeredAddress: { value: 'Not available', status: 'not-available' },
        signatoryName:     { value: 'Not available', status: 'not-available' },
        mobile:            { value: 'Not available', status: 'not-available', verified: false },
        email:             { value: 'Not available', status: 'not-available' },
        gstTurnover:       { value: 'Not available', status: 'not-available' },
        itrTurnover:       { value: 'Not available', status: 'not-available' },
        itrNetProfit:      { value: 'Not available', status: 'not-available' },
        bankName:          { value: 'Not available', status: 'not-available' },
        accountNumber:     { value: 'Not available', status: 'not-available' },
        ifsc:              { value: 'Not available', status: 'not-available' },
        accountHolderName: { value: 'Not available', status: 'not-available' },
        averageMonthlyBalance: { value: 'Not available', status: 'not-available' },
      },
      nextStep: 'AWAIT_MANUAL_NAME',
      customerUpdate: null,
      gstConsentUpdate: null,
    };
  }

  // Found — fill registry fields.
  return {
    messages: [
      msg('agent', `Found it. Pulling registry data for ${customer.businessName}…`),
      msg(
        'agent',
        `Registry data loaded:\n• Business: ${customer.businessName}\n• Entity: ${customer.entityType}\n• PAN: ${customer.pan}\n• GSTIN: ${customer.gstin}\n• Registered: ${customer.registrationDate}\n• Signatory: ${customer.signatoryName}`
      ),
      msg('agent', 'May I fetch the GST filing data to pre-fill the turnover? (yes / no)'),
    ],
    formUpdates: {
      businessName:      { value: customer.businessName, status: 'filled' },
      entityType:        { value: customer.entityType, status: 'filled' },
      pan:               { value: customer.pan, status: 'filled' },
      gstin:             { value: customer.gstin, status: 'filled' },
      registrationDate:  { value: customer.registrationDate, status: 'filled' },
      registeredAddress: { value: customer.registeredAddress, status: 'filled' },
      signatoryName:     { value: customer.signatoryName, status: 'filled' },
      email:             { value: customer.email, status: 'filled' },
    },
    nextStep: 'AWAIT_GST_CONSENT',
    customerUpdate: customer,
    gstConsentUpdate: null,
  };
}

function handleManualName(state, event) {
  const name = event.value.trim();
  return {
    messages: [
      msg('agent', `Got it — Business Name recorded as "${name}".`),
      msg(
        'agent',
        'Since no registry data was found, all other fields remain Not available. The application is ready for a human reviewer to verify.\n\nNext step: a reviewer should independently verify the business details before proceeding with the loan.'
      ),
    ],
    formUpdates: {
      businessName: { value: name, status: 'filled' },
    },
    nextStep: 'REVIEW',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

function handleGstConsent(state, event) {
  const input = event.value.trim().toLowerCase();
  const customer = state.customer;

  if (input === 'yes' || input === 'y') {
    return {
      messages: [
        msg('agent', 'Fetching GST filing data…'),
        msg('agent', `GST data loaded. Annual turnover: ₹${customer.gstTurnover}.`),
        msg(
          'agent',
          `Next, I'll verify the mobile number linked to this account. An OTP has been sent to ${customer.mobileMasked}. Please enter it.`
        ),
      ],
      formUpdates: {
        gstTurnover: { value: `₹${customer.gstTurnover}`, status: 'filled' },
      },
      nextStep: 'AWAIT_OTP',
      customerUpdate: null,
      gstConsentUpdate: true,
    };
  }

  // no / anything else
  return {
    messages: [
      msg('agent', 'Understood — GST turnover will stay as Not available.'),
      msg(
        'agent',
        `Next, I'll verify the mobile number linked to this account. An OTP has been sent to ${customer.mobileMasked}. Please enter it.`
      ),
    ],
    formUpdates: {
      gstTurnover: { value: 'Not available', status: 'not-available' },
    },
    nextStep: 'AWAIT_OTP',
    customerUpdate: null,
    gstConsentUpdate: false,
  };
}

function handleOtp(state, event) {
  const input = event.value.trim();
  const customer = state.customer;

  if (input !== MOCK_OTP) {
    return {
      messages: [
        msg('agent', 'That OTP doesn\'t match. Please check and try again.'),
      ],
      formUpdates: {},
      nextStep: 'AWAIT_OTP',
      customerUpdate: null,
      gstConsentUpdate: null,
    };
  }

  return {
    messages: [
      msg('agent', 'Mobile verified successfully.'),
      msg(
        'agent',
        'Next step: please upload the ITR (mock). This lets me fill the ITR turnover and net profit, and cross-check them against the GST data.'
      ),
    ],
    formUpdates: {
      mobile: { value: customer.mobileMasked, status: 'filled', verified: true },
    },
    nextStep: 'AWAIT_ITR',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

function handleItr(state, _event) {
  const customer = state.customer;
  const itrVal = parseTurnover(customer.itrTurnover);

  // Cross-check against GST turnover if consent was given.
  let itrTurnoverStatus = 'filled';
  let gstTurnoverStatus = 'filled';
  let flagReason = null;
  let flagMessages = [];

  if (state.gstConsentGiven) {
    const gstVal = parseTurnover(customer.gstTurnover);
    const gap = Math.abs(itrVal - gstVal);
    if (gap > TURNOVER_FLAG_THRESHOLD) {
      itrTurnoverStatus = 'flagged';
      gstTurnoverStatus = 'flagged';
      flagReason = `Gap of ₹${formatINR(gap)} between ITR (₹${customer.itrTurnover}) and GST (₹${customer.gstTurnover}) turnover`;
      flagMessages = [
        msg(
          'agent',
          `Turnover mismatch detected. ITR reports ₹${customer.itrTurnover} but GST shows ₹${customer.gstTurnover} — a gap of ₹${formatINR(gap)}. Both fields have been flagged for reviewer attention.`
        ),
      ];
    } else {
      flagMessages = [
        msg('agent', `ITR and GST turnover match — ₹${customer.itrTurnover}. No discrepancy.`),
      ];
    }
  } else {
    flagMessages = [
      msg('agent', `ITR data loaded: turnover ₹${customer.itrTurnover}, net profit ₹${customer.itrNetProfit}.`),
    ];
  }

  return {
    messages: [
      msg('agent', 'ITR uploaded (mock). Reading the data…'),
      ...flagMessages,
      msg(
        'agent',
        'Next step: please upload the Bank Statement (mock). I\'ll fill the bank details and verify the account holder name.'
      ),
    ],
    formUpdates: {
      itrTurnover: {
        value: `₹${customer.itrTurnover}`,
        status: itrTurnoverStatus,
        flagReason: itrTurnoverStatus === 'flagged' ? flagReason : undefined,
      },
      itrNetProfit: { value: `₹${customer.itrNetProfit}`, status: 'filled' },
      // Update GST status too if it was flagged
      ...(state.gstConsentGiven && gstTurnoverStatus === 'flagged'
        ? {
            gstTurnover: {
              value: `₹${customer.gstTurnover}`,
              status: 'flagged',
              flagReason: flagReason,
            },
          }
        : {}),
    },
    nextStep: 'AWAIT_BANK',
    customerUpdate: null,
    gstConsentUpdate: null,
    itrFlagReason: flagReason,
  };
}

function handleBank(state, _event) {
  const customer = state.customer;
  const businessName = state.form.businessName.value;

  const holderMatches =
    customer.accountHolderName.trim().toLowerCase() ===
    businessName.trim().toLowerCase();

  const holderStatus = holderMatches ? 'filled' : 'flagged';
  const holderFlagReason = holderMatches
    ? undefined
    : `Account is in "${customer.accountHolderName}", not the business name "${businessName}"`;

  const holderMessages = holderMatches
    ? [msg('agent', `Account holder name matches the business name. No discrepancy.`)]
    : [
        msg(
          'agent',
          `Account holder mismatch. The bank account is in the name "${customer.accountHolderName}", not the business name "${businessName}". This has been flagged for reviewer attention.`
        ),
      ];

  return {
    messages: [
      msg('agent', 'Bank statement uploaded (mock). Reading the data…'),
      msg(
        'agent',
        `Bank details loaded: ${customer.bankName}, account ${customer.accountNumber}, IFSC ${customer.ifsc}, average monthly balance ₹${customer.averageMonthlyBalance}.`
      ),
      ...holderMessages,
      msg('agent', 'Almost there. How much credit does the dealer need? Please enter the loan amount requested (in ₹).'),
    ],
    formUpdates: {
      bankName:              { value: customer.bankName, status: 'filled' },
      accountNumber:         { value: customer.accountNumber, status: 'filled' },
      ifsc:                  { value: customer.ifsc, status: 'filled' },
      accountHolderName:     { value: customer.accountHolderName, status: holderStatus, flagReason: holderFlagReason },
      averageMonthlyBalance: { value: `₹${customer.averageMonthlyBalance}`, status: 'filled' },
    },
    nextStep: 'AWAIT_LOAN_AMOUNT',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

function handleLoanAmount(state, event) {
  const amount = event.value.trim();
  return {
    messages: [
      msg('agent', `Loan amount noted: ₹${amount}.`),
      msg(
        'agent',
        'Last question: what is the purpose of this loan, and are there any existing loan obligations? (e.g. "Stock purchase — no existing loans")'
      ),
    ],
    formUpdates: {
      loanAmountRequested: { value: `₹${amount}`, status: 'filled' },
    },
    nextStep: 'AWAIT_PURPOSE',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

function handlePurpose(state, event) {
  const purpose = event.value.trim();

  // Build the summary.
  const form = state.form;
  const allFields = Object.entries(form);
  const filledCount = allFields.filter(([, f]) => f.status === 'filled').length + 1; // +1 for purpose we're about to fill
  const flaggedFields = allFields.filter(([, f]) => f.status === 'flagged');
  const naFields = allFields.filter(([, f]) => f.status === 'not-available');

  let summaryLines = [
    `Application complete. Here's the summary:\n• Fields filled: ${filledCount}`,
  ];

  if (flaggedFields.length > 0) {
    summaryLines.push(
      `• Flagged items (${flaggedFields.length}) — need reviewer attention:\n` +
        flaggedFields.map(([key, f]) => `  – ${fieldLabel(key)}: ${f.flagReason}`).join('\n')
    );
  } else {
    summaryLines.push('• No mismatches detected — all cross-checks passed.');
  }

  if (naFields.length > 0) {
    summaryLines.push(
      `• Not available (${naFields.length}): ${naFields.map(([key]) => fieldLabel(key)).join(', ')}`
    );
  }

  summaryLines.push(
    'Nothing has been guessed. The application is ready for a human reviewer to verify before proceeding.'
  );

  return {
    messages: [
      msg('agent', `Loan purpose recorded.`),
      msg('agent', summaryLines.join('\n\n')),
    ],
    formUpdates: {
      loanPurpose: { value: purpose, status: 'filled' },
    },
    nextStep: 'REVIEW',
    customerUpdate: null,
    gstConsentUpdate: null,
  };
}

// Human-readable labels for the summary.
function fieldLabel(key) {
  const labels = {
    businessName:          'Business Name',
    entityType:            'Entity Type',
    pan:                   'PAN',
    gstin:                 'GSTIN',
    registrationDate:      'Registration Date',
    registeredAddress:     'Registered Address',
    signatoryName:         'Signatory Name',
    mobile:                'Mobile',
    email:                 'Email',
    gstTurnover:           'GST Annual Turnover',
    itrTurnover:           'ITR Turnover',
    itrNetProfit:          'ITR Net Profit',
    bankName:              'Bank Name',
    accountNumber:         'Account Number',
    ifsc:                  'IFSC',
    accountHolderName:     'Account Holder Name',
    averageMonthlyBalance: 'Average Monthly Balance',
    loanAmountRequested:   'Loan Amount Requested',
    loanPurpose:           'Loan Purpose / Existing Obligations',
  };
  return labels[key] || key;
}

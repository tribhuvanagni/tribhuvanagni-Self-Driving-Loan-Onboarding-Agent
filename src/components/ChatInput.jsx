import { useState, useRef, useEffect } from 'react';

// Steps that use action buttons instead of free text.
const ACTION_STEPS = {
  AWAIT_ITR: {
    label: 'Upload ITR (mock)',
    actionKey: 'uploadItr',
  },
  AWAIT_BANK: {
    label: 'Upload Bank Statement (mock)',
    actionKey: 'uploadBank',
  },
};

export default function ChatInput({ step, isTyping, onUserMessage, onAction }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  // Focus the input whenever the step changes and it's a text step.
  useEffect(() => {
    if (!isTyping && !ACTION_STEPS[step]) {
      inputRef.current?.focus();
    }
  }, [step, isTyping]);

  const disabled = isTyping || step === 'REVIEW';

  const actionStep = ACTION_STEPS[step];

  function handleSubmit(e) {
    e.preventDefault();
    if (disabled || !text.trim()) return;
    onUserMessage(text);
    setText('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  }

  if (step === 'REVIEW') {
    return (
      <div className="chat-input-area">
        <p className="chat-input-done">Application complete. Review the form on the right.</p>
      </div>
    );
  }

  if (actionStep) {
    return (
      <div className="chat-input-area">
        <button
          id={`action-btn-${actionStep.actionKey}`}
          className="action-button"
          disabled={disabled}
          onClick={() => onAction(actionStep.actionKey)}
        >
          {actionStep.label}
        </button>
      </div>
    );
  }

  // Determine placeholder based on step.
  const placeholders = {
    START:            'Enter PAN or GSTIN…',
    AWAIT_IDENTIFIER: 'Enter PAN or GSTIN…',
    AWAIT_MANUAL_NAME: 'Enter business name…',
    AWAIT_GST_CONSENT: 'yes or no…',
    AWAIT_OTP:        'Enter 6-digit OTP…',
    AWAIT_LOAN_AMOUNT: 'Enter amount in ₹…',
    AWAIT_PURPOSE:    'Describe purpose and existing obligations…',
  };

  return (
    <form className="chat-input-area" onSubmit={handleSubmit} noValidate>
      <input
        id="chat-text-input"
        ref={inputRef}
        className="chat-input"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholders[step] || 'Type your message…'}
        disabled={disabled}
        aria-label="Chat input"
        autoComplete="off"
      />
      <button
        id="chat-send-btn"
        className="send-button"
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label="Send message"
      >
        Send
      </button>
    </form>
  );
}

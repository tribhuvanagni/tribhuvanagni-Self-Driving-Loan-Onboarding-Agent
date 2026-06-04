import { useReducer, useCallback, useEffect, useRef } from 'react';
import ChatPanel from './components/ChatPanel.jsx';
import FormPanel from './components/FormPanel.jsx';
import { getInitialState, processEvent } from './agent/agentEngine.js';

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case 'APPEND_MESSAGES': {
      return { ...state, messages: [...state.messages, ...action.messages] };
    }
    case 'SET_TYPING': {
      return { ...state, isTyping: action.value };
    }
    case 'APPLY_ENGINE_RESULT': {
      const { engineResult } = action;
      const newForm = { ...state.form };

      Object.entries(engineResult.formUpdates).forEach(([key, update]) => {
        newForm[key] = { ...newForm[key], ...update };
      });

      return {
        ...state,
        messages: [...state.messages, ...engineResult.messages],
        form: newForm,
        step: engineResult.nextStep,
        isTyping: false,
        customer:
          engineResult.customerUpdate !== null
            ? engineResult.customerUpdate
            : state.customer,
        gstConsentGiven:
          engineResult.gstConsentUpdate !== null
            ? engineResult.gstConsentUpdate
            : state.gstConsentGiven,
      };
    }
    case 'UPDATE_FIELD': {
      const newForm = { ...state.form };
      newForm[action.key] = { ...newForm[action.key], value: action.value };
      return { ...state, form: newForm };
    }
    case 'RESET': {
      return getInitialState();
    }
    default:
      return state;
  }
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, () => getInitialState());

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const runAgentStep = useCallback((event) => {
    dispatch({ type: 'SET_TYPING', value: true });
    const delay = 700 + Math.floor(Math.random() * 300);
    setTimeout(() => {
      const result = processEvent(stateRef.current, event);
      dispatch({ type: 'APPLY_ENGINE_RESULT', engineResult: result });
    }, delay);
  }, []);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    runAgentStep({ value: '' });
  }, [runAgentStep]);

  const handleUserMessage = useCallback((text) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text: text.trim() };
    dispatch({ type: 'APPEND_MESSAGES', messages: [userMsg] });
    runAgentStep({ value: text.trim() });
  }, [runAgentStep]);

  const handleAction = useCallback((actionKey) => {
    const labels = {
      uploadItr:  'Upload ITR (mock)',
      uploadBank: 'Upload Bank Statement (mock)',
    };
    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: `[${labels[actionKey] || actionKey}]`,
    };
    dispatch({ type: 'APPEND_MESSAGES', messages: [userMsg] });
    runAgentStep({ value: actionKey });
  }, [runAgentStep]);

  const handleFieldEdit = useCallback((key, value) => {
    dispatch({ type: 'UPDATE_FIELD', key, value });
  }, []);

  // Reset clears everything and re-triggers the agent greeting.
  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    started.current = false;
    setTimeout(() => {
      runAgentStep({ value: '' });
    }, 100);
  }, [runAgentStep]);

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo" aria-hidden="true">N</div>
          <span className="header-name">Neenv</span>
        </div>
        <span className="header-subtitle">Self-Driving Loan Onboarding</span>
      </header>
      <main className="app-main">
        <ChatPanel
          messages={state.messages}
          isTyping={state.isTyping}
          step={state.step}
          onUserMessage={handleUserMessage}
          onAction={handleAction}
          onReset={handleReset}
        />
        <FormPanel
          form={state.form}
          onFieldEdit={handleFieldEdit}
        />
      </main>
    </div>
  );
}

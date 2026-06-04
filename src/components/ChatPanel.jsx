import MessageList from './MessageList.jsx';
import ChatInput from './ChatInput.jsx';

export default function ChatPanel({ messages, isTyping, step, onUserMessage, onAction, onReset }) {
  return (
    <section className="chat-panel" aria-label="Loan onboarding chat">
      <div className="chat-panel-header">
        <div className="agent-avatar" aria-hidden="true">N</div>
        <div>
          <div className="agent-name">Neenv Agent</div>
          <div className="agent-status">
            {isTyping ? 'Thinking…' : 'Ready'}
          </div>
        </div>
        <button
          className="reset-btn"
          onClick={onReset}
          title="Start over"
        >
          ↺ Reset
        </button>
      </div>
      <MessageList messages={messages} isTyping={isTyping} />
      <ChatInput
        step={step}
        isTyping={isTyping}
        onUserMessage={onUserMessage}
        onAction={onAction}
      />
    </section>
  );
}
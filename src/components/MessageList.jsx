import { useEffect, useRef } from 'react';

export default function MessageList({ messages, isTyping }) {
  const bottomRef = useRef(null);

  // Auto-scroll to newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="message-list" role="log" aria-live="polite" aria-label="Conversation">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`message message--${m.role}`}
        >
          {m.role === 'agent' && (
            <div className="message-bubble message-bubble--agent">
              {formatText(m.text)}
            </div>
          )}
          {m.role === 'user' && (
            <div className="message-bubble message-bubble--user">
              {m.text}
            </div>
          )}
        </div>
      ))}

      {isTyping && (
        <div className="message message--agent">
          <div className="message-bubble message-bubble--agent typing-indicator" aria-label="Agent is typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

// Render newlines as line breaks.
function formatText(text) {
  return text.split('\n').map((line, i, arr) => (
    <span key={i}>
      {line}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

const TypingIndicator = ({ users }) => {
  if (users.length === 0) return null;

  const message =
    users.length === 1
      ? `${users[0]} is typing...`
      : `${users.slice(0, 2).join(", ")} are typing...`;

  return (
    <div className="typing-indicator">
      <span className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </span>

      <span>{message}</span>
    </div>
  );
};

export default TypingIndicator;
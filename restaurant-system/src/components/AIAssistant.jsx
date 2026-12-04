import { useEffect, useRef, useState } from "react";
import { suggestedQuestions } from "../data/aiResponses";
import "./AIAssistant.css";

function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hi! I'm your restaurant assistant. Ask me about specials, dietary options, or recommendations.",
    },
  ]);

  const bottomRef = useRef(null);

  // Keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  function addMessage(sender, text) {
    setMessages((current) => [
      ...current,
      { id: current.length + 1, sender, text },
    ]);
  }

  // Ask the backend, which answers using the database
  async function sendMessage(text) {
    const question = text.trim();
    if (!question || isSending) return;

    addMessage("user", question);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("http://localhost:5000/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      addMessage("bot", data.reply);
    } catch (error) {
      console.error("Assistant error:", error);
      addMessage("bot", "Sorry, I can't reach the assistant right now.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <>
      <button
        className="ai-toggle"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
      >
        {isOpen ? "Close Chat" : "💬 Ask AI"}
      </button>

      {isOpen && (
        <div className="ai-chat" role="dialog" aria-label="AI assistant">
          <div className="ai-header">Restaurant Assistant</div>

          <div className="ai-messages">
            {messages.map((message) => (
              <div key={message.id} className={`ai-message ${message.sender}`}>
                {message.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="ai-suggestions">
            {suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                disabled={isSending}
                onClick={() => sendMessage(question)}
              >
                {question}
              </button>
            ))}
          </div>

          <form className="ai-input" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Type your question..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit" disabled={isSending}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default AIAssistant;

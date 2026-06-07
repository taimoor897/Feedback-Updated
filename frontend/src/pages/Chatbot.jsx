import React, { useState } from "react";
import API from "../api";
import "./Chatbot.css";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await API.post("/chatbot/ask", {
        message: input,
      });

      const botMsg = { sender: "bot", text: res.data.reply };

      speak(res.data.reply);

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Error connecting to chatbot" },
      ]);
    }

    setInput("");
  };




  const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = false;
  recognition.lang = "en-US";

  recognition.onresult = (event) => {
    const voiceText = event.results[0][0].transcript;
    setInput(voiceText);
    setListening(false);
  };

  recognition.onerror = () => {
    setListening(false);
  };
}





const startVoice = () => {
    if (!recognition) {
      alert("Speech recognition not supported in this browser");
      return;
    }
  
    setListening(true);
    recognition.start();
  };




  const speak = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.rate = 1;
    window.speechSynthesis.speak(speech);
  };

  return (
    <>
      {/* 🤖 Floating Icon */}
      <div className="chat-icon" onClick={() => setOpen(!open)}>
        🤖
      </div>

      {/* 💬 Chat Window */}
      {open && (
        <div className="chat-container">
          <div className="chat-header">
            <span>AI Assistant</span>
            <button onClick={() => setOpen(false)}>✖</button>
          </div>

          <div className="chat-box">
            {messages.map((m, i) => (
              <div key={i} className={m.sender}>
                {m.text}
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something..."
              
            />
            <button onClick={sendMessage}>Send</button>
            <button onClick={startVoice}>
  🎤
</button>

{listening && <span style={{ marginLeft: "10px" }}>🎧 Listening...</span>}
          </div>
        </div>
      )}
    </>
  );
}
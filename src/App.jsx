import React, { useEffect, useRef, useState, useContext } from "react";
import Login from "./components/Login";
import LoginContext from "./contexts/LoginContext";
import { listenForAuthChanges, logoutUser } from "./config/googleLogin";
import "./App.css"

function App() {
  const ws = useRef(null);

  // getting user from loggin in usin google sign in
  const { user,setUser} = useContext(LoginContext);

  // ✅ Subscribe to Firebase auth changes
  useEffect(() => {
    const unsubscribe = listenForAuthChanges(setUser);
    return () => unsubscribe();
  }, [setUser]);

  const [username, setUsername] = useState("");
  const [inputName, setInputName] = useState("");
  const [connected, setConnected] = useState(false);

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [targetUser, setTargetUser] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [unread, setUnread] = useState({});

  //These hold the latest values of username and targetUser
  // so the WebSocket callbacks (which are outside React’s render cycle)
  // can always access fresh data.
  const usernameRef = useRef(username);
  const targetUserRef = useRef(targetUser);


  const WS_BASE_URL = import.meta.env.VITE_WS_URL;

  //Without this, WebSocket would use stale values for username or target (causing missing messages).
  useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  useEffect(() => {
    targetUserRef.current = targetUser;
  }, [targetUser]);

  useEffect(() => {
    if (ws.current) return;

    const socket = new WebSocket(`wss://${WS_BASE_URL}`);
    ws.current = socket;

    socket.onopen = () => console.log("✅ Connected to server");

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === "onlineUsers") {
          setOnlineUsers(parsed.data.filter((u) => u !== usernameRef.current));
        } else if (parsed.type === "history") {
          setMessages(parsed.data);
        } else if (parsed.type === "message") {
          const msg = parsed.data;
          const currentChatId = [usernameRef.current, targetUserRef.current]
            .sort()
            .join("_");

          // 🧠 Ignore messages we already sent (avoid duplicate)
          if (msg.user === usernameRef.current) return;

          // 🧠 If it's for the open chat, append it
          if (msg.chatId === currentChatId) {
            setMessages((prev) => [...prev, msg]);
          }
        } else if (parsed.type === "unreadUpdate") {
          setUnread(parsed.data);
        }
      } catch (err) {
        console.error("Invalid WS message:", event.data, err);
      }
    };

    socket.onclose = () => console.log("❌ Disconnected from server");

    return () => {
      socket.close();
      ws.current = null;
    };
  }, []); // ✅ stays empty

  const handleJoin = () => {
    if (!inputName.trim()) return alert("Enter your name!");
    setUsername(inputName);
    setConnected(true);
    ws.current.send(JSON.stringify({ type: "registerUser", user: inputName }));
  };

  const handleSelectUser = (user) => {
    setTargetUser(user);
    setMessages([]);
    ws.current.send(
      JSON.stringify({ type: "joinChat", user: username, target: user })
    );
  };

  const sendMessage = () => {
    if (!input.trim() || !targetUser) return;

    // optimistic message to show immediately
    const newMsg = {
      user: username,
      text: input,
      chatId: [username, targetUser].sort().join("_"),
      createdAt: new Date().toISOString(),
      // optional: _id could be generated on server, but for local view it's fine without
    };

    setMessages((prev) => [...prev, newMsg]);
    console.log(messages);

    // send to server (server will persist and broadcast)
    ws.current.send(JSON.stringify({ type: "message", text: input }));

    setInput("");
  };

  return (
    <>
      {user ? (
            <div className="chat-container">
            <button onClick={logoutUser} className="logout-btn">
              Logout
            </button>
      
            {!connected ? (
              <div className="join-container">
                <h2>Your Chit-Chat Name</h2>
                <input
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="Your name"
                  className="name-input"
                />
                <button onClick={handleJoin} className="join-btn">
                  Join Chat
                </button>
              </div>
            ) : (
              <>
                {/* Sidebar */}
                <div className="sidebar">
                  <h3 className="sidebar-title">👥 Online Users</h3>
                  {onlineUsers.length === 0 && (
                    <p className="no-users">No other users online.</p>
                  )}
                  <ul className="user-list">
                    {onlineUsers.map((user) => (
                      <li
                        key={user}
                        onClick={() => handleSelectUser(user)}
                        className={`user-item ${
                          user === targetUser ? "active" : ""
                        }`}
                      >
                        <span>{user}</span>
                        {unread[user] && unread[user] > 0 && (
                          <span className="unread-badge">{unread[user]}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
      
                {/* Main Chat Area */}
                <div className="chat-main">
                  {targetUser ? (
                    <>
                      <h2>
                        💬 Chatting with{" "}
                        <span className="target-user">{targetUser}</span>
                      </h2>
      
                      <div className="message-box">
                        {messages.length === 0 ? (
                          <p className="no-messages">No messages yet...</p>
                        ) : (
                          messages.map((msg, i) => (
                            <div
                              key={i}
                              className={`message ${
                                msg.user === username ? "sent" : "received"
                              }`}
                            >
                              <strong>
                                {msg.user === username ? "You" : msg.user}:
                              </strong>{" "}
                              <span>{msg.text}</span>
                            </div>
                          ))
                        )}
                      </div>
      
                      <div className="message-input-area">
                        <input
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                          placeholder="Type message..."
                          className="message-input"
                        />
                        <button onClick={sendMessage} className="send-btn">
                          Send
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="no-chat-selected">
                      Select a user to start chatting 👈
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
      
      ) : (
        <Login />
      )}
    </>
  );
}

export default App;

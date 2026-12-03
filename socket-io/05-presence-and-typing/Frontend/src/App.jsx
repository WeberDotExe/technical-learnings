
import { useEffect, useState,useRef } from "react";

import { socket } from "./services/socket";

import UsernameForm from "./components/UsernameForm";
import RoomForm from "./components/RoomForm";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import MessageInput from "./components/MessageInput";
import OnlineUsers from "./components/OnlineUsers.jsx";
import TypingIndicator from "./components/TypingIndicator";

import "./App.css";

const App = () => {

const typingTimeoutRef = useRef(null);
const isTypingRef = useRef(false);

  const [isConnected, setIsConnected] = useState(false);

  const [username, setUsername] = useState("");
  const [activeUsername, setActiveUsername] = useState("");

  const [joined, setJoined] = useState(false);

  const [roomName, setRoomName] = useState("");
  const [activeRoom, setActiveRoom] = useState("");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [error, setError] = useState("");

  const [onlineUsers, setOnlineUsers] = useState([]);

  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    const onConnect = () => {
      setIsConnected(true);
      setError("");
    };

    const onDisconnect = () => {
      setIsConnected(false);
      setJoined(false);
      setActiveUsername("");
      setActiveRoom("");
      setMessages([]);
      setError("Disconnected from the server. Please reconnect.");
    };

    const onConnectError = (error) => {
      setError(error.message);
    };

    const onChatJoined = (data) => {
      setActiveUsername(data.username);
      setJoined(true);
      setError("");
    };

    const onRoomJoined = (room) => {
      setActiveRoom(room);
      setRoomName("");
      setMessages([]);
      setError("");
    };

    const onRoomLeft = () => {
      setActiveRoom("");
      setMessages([]);
      setError("");
    };

    const onReceiveMessage = (data) => {
      setMessages((previousMessages) => [
        ...previousMessages,
        data,
      ]);
    };

    const onChatError = (message) => {
      setError(message);
    };

    const onOnlineUsers = (users) => {
  setOnlineUsers(users);
};

  const onUserTyping = ({ username }) => {
  setTypingUsers((prevUsers) => {
    if (prevUsers.includes(username)) return prevUsers;

    return [...prevUsers, username];
  });
};

const onUserStopTyping = ({ username }) => {
  setTypingUsers((prevUsers) =>
    prevUsers.filter((user) => user !== username)
  );
};

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);

    socket.on("chat-joined", onChatJoined);
    socket.on("room-joined", onRoomJoined);
    socket.on("room-left", onRoomLeft);

    socket.on("receive-message", onReceiveMessage);
    socket.on("chat-error", onChatError);

    socket.on("online-users", onOnlineUsers);
    socket.on("user-typing", onUserTyping);
socket.on("user-stop-typing", onUserStopTyping);

    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);

      socket.off("chat-joined", onChatJoined);
      socket.off("room-joined", onRoomJoined);
      socket.off("room-left", onRoomLeft);

      socket.off("receive-message", onReceiveMessage);
      socket.off("chat-error", onChatError);

      socket.off("online-users", onOnlineUsers);
      socket.off("user-typing", onUserTyping);
socket.off("user-stop-typing", onUserStopTyping);

      socket.disconnect();
    };
  }, []);

  const handleJoinChat = (event) => {
    event.preventDefault();

    if (!username.trim() || !isConnected) return;

    setError("");
    socket.emit("join-chat", username);
  };

  const handleJoinRoom = (event) => {
    event.preventDefault();

    if (!roomName.trim() || !joined) return;

    setError("");
    socket.emit("join-room", roomName);
  };

  const handleLeaveRoom = () => {
    if (!activeRoom) return;

    setError("");
    socket.emit("leave-room");
  };

  const handleSendMessage = (event) => {
    event.preventDefault();

    clearTimeout(typingTimeoutRef.current);

if (isTypingRef.current) {
  socket.emit("stop-typing");
  isTypingRef.current = false;
}

    if (!message.trim() || !activeRoom) return;

    socket.emit("send-message", {
      message,
    });

    setMessage("");
  };

 const handleMessageChange = (value) => {
  setMessage(value);

  // If the input is cleared, stop typing immediately
  if (!value.trim()) {
    clearTimeout(typingTimeoutRef.current);

    if (isTypingRef.current) {
      socket.emit("stop-typing");
      isTypingRef.current = false;
    }

    return;
  }

  // Only emit "typing" once per typing session
  if (!isTypingRef.current) {
    socket.emit("typing");
    isTypingRef.current = true;
  }

  // Restart the inactivity timer on every keystroke
  clearTimeout(typingTimeoutRef.current);

  typingTimeoutRef.current = setTimeout(() => {
    socket.emit("stop-typing");
    isTypingRef.current = false;
  }, 2000);
};

  return (
    <main className="app-container">
      {!joined ? (
        <UsernameForm
          username={username}
          setUsername={setUsername}
          onJoin={handleJoinChat}
          disabled={!isConnected}
          isConnected={isConnected}
        />
      ) : (
        <div className="chat-container">
          <ChatHeader
            username={activeUsername}
            isConnected={isConnected}
            activeRoom={activeRoom}
          />

          <OnlineUsers
            users={onlineUsers}
            currentUsername={activeUsername}
          />

          <RoomForm
            roomName={roomName}
            setRoomName={setRoomName}
            activeRoom={activeRoom}
            onJoinRoom={handleJoinRoom}
            onLeaveRoom={handleLeaveRoom}
            disabled={!isConnected}
          />

          {activeRoom ? (
            <>
              <MessageList
                messages={messages}
                socketId={socket.id}
              />

              <TypingIndicator users={typingUsers} />

              
              <MessageInput
                message={message}
                onSend={handleSendMessage}
                onMessageChange={handleMessageChange}
                disabled={!isConnected }
              />
            </>
          ) : (
            <div className="room-placeholder">
              <h2>Join a room to start chatting</h2>
              <p>
                Enter a room name above to start a separate
                conversation.
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}
    </main>
  );
};

export default App;

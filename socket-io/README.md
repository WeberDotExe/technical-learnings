<p align="center">
  <img src="./assets/sockethead.png" width="100%" alt="Socket.IO Repository Banner">
</p>
  
A hands-on journey into real-time communication with Socket.IO, starting with the fundamentals and gradually building a room-based chat application with online presence and typing indicators.

This repository contains the concepts I explored, the experiments I ran, and the application I built while learning how real-time communication works between a frontend and backend.

## What I Covered

The learning is organized into five chapters, with each one building on the previous chapter.

<p align="center">
  <img
    src="./assets/socketmiddle.png"
    width="100%"
    alt="Socket.IO Learning Journey"
  >
</p>

### 01. Socket.IO Fundamentals

Started by establishing real-time communication between the frontend and backend.

- Installing and configuring Socket.IO
- Establishing client-server connections
- Understanding unique socket IDs
- Sending and receiving events
- `socket.emit()`, `io.emit()`, and `socket.broadcast.emit()`
- Testing connections across multiple browser tabs

### 02. Events & Lifecycle

Explored how socket connections behave throughout their lifecycle.

- Connection and disconnection events
- Understanding disconnect reasons
- Polling-to-WebSocket transport upgrade
- Automatic and manual reconnection
- Acknowledgements (ACK)
- ACK timeouts and connection errors

### 03. Broadcasting & Rooms

Learned how to organize connected clients into rooms and control who receives an event.

- Creating and joining rooms
- Leaving rooms
- Broadcasting messages to rooms
- `io.to(room).emit()`
- `socket.to(room).emit()`
- Isolating communication between different rooms

### 04. Real-Time Chat Application

Put the concepts together by building a real-time chat application using React, Node.js, Express, and Socket.IO.

- Username-based joining
- Creating, joining, and leaving rooms
- Real-time messaging
- Message validation
- Unique message IDs and timestamps
- Reusable React components
- Socket service and React state management
- Fullscreen dark-themed chat interface

### 05. Presence & Typing Indicators

Extended the chat application to show who's online and when someone is typing.

- Online users list
- Presence tracking using JavaScript `Map` and `Set`
- Supporting multiple tabs with the same username
- Socket-specific disconnect handling
- Room-based typing events
- Animated typing indicator
- Automatic stop-typing detection using `useRef` and timers
- Temporary backend logging for debugging

## Application Architecture

<p align="center">
  <img
    src="./assets/sockettail.png"
    width="100%"
    alt="Real-Time Chat Application Architecture"
  >
</p>

## Project Structure

```text
socket-io/
│
├── 01-socketio-fundamentals/
│
├── 02-events-and-lifecycle/
│
├── 03-broadcasting-and-rooms/
│
├── 04-real-time-chat-app/
│
└── 05-presence-and-typing/
```

## Tech Stack

- **Frontend:** React, JavaScript
- **Backend:** Node.js, Express.js
- **Real-Time Communication:** Socket.IO
- **Other Concepts:** React Hooks, JavaScript Map & Set

## What I Took Away

The biggest thing I learned is that real-time communication is about more than just sending messages between two clients.

Understanding connection lifecycles, managing rooms, handling multiple connections for the same user, and keeping presence information accurate all matter when building something that needs to work reliably.

Building the chat application helped connect those concepts instead of treating them as isolated Socket.IO examples.

## What's Next

This repository will continue to grow as I explore more backend and real-time engineering concepts.

---

**Built through hands-on learning, experimentation, and implementation.**

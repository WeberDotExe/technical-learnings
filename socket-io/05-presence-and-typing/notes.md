
# Chapter 05 — My Notes

## 1. Presence Tracking

In the previous chapter, we were mainly focused on sending messages between users. In this chapter, I wanted to show who's currently online.

One socket connection represents one connected tab/device, not necessarily one user.

So I used:

```js
const onlineUsers = new Map();
```

Each username stores a `Set` of socket IDs.

Example:

```text
taufeek → socket-A, socket-B
fauteek → socket-C
```

This prevents the same username from appearing multiple times when connected from multiple tabs.

## 2. Why Map + Set?

If I stored only one socket ID per username, opening a second tab could overwrite the first connection.

With a Set, I can keep track of all connections belonging to the same username.

When a socket disconnects:

1. Remove its socket ID from the Set.
2. Check if any other connections remain.
3. If the Set is empty, remove that username from the Map.
4. Broadcast the updated online users list.

This was important during my multiple-tab testing.

## 3. `socket.data`

I used `socket.data` to store information related to a connection, such as:

```js
socket.data.username
socket.data.room
```

This makes it easier for the server to know who is sending an event and which room they're currently interacting with.

## 4. Room-Based Typing Events

For typing indicators, I used these events:

```text
typing
stop-typing
user-typing
user-stop-typing
```

The client emits `typing` and `stop-typing`.

The backend forwards `user-typing` and `user-stop-typing` to the other members of the same room.

I used:

```js
socket.to(room).emit(...)
```

This excludes the sender and prevents typing events from being broadcast to everyone in the application.

## 5. Typing Timer

Initially, typing events were emitted on every keystroke. That worked, but it created unnecessary events.

I improved it by using a timer in React.

Every keystroke resets the timer. If the user doesn't type for 2 seconds, the frontend emits `stop-typing`.

I also stop typing immediately when:

- The input is cleared
- A message is sent

I used `useRef` for the timeout because I needed to store and clear the timer without causing React re-renders.

## 6. Multiple Tabs Testing

I tested the same username in two browser tabs.

The username appeared only once in the online users list. When one tab was closed, the username remained online because the other tab was still connected.

When the final connection closed, the username disappeared.

This confirmed that the Map + Set approach was working as expected.

## 7. Limitations

- Usernames are temporary identities; proper authentication isn't implemented yet.
- Presence is stored in memory, so restarting the server clears it.
- The current implementation is designed for a single backend server.
- Presence tracking across multiple server instances would require shared state, such as Redis.
- Room-switching while someone is typing still needs proper edge-case handling.

## What I Learned

Presence isn't the same as tracking socket connections. A single user can have multiple connections.

Typing indicators also need cleanup logic. Otherwise, a user can appear to be typing even after they have stopped or disconnected.

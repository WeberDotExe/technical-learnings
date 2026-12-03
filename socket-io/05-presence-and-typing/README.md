
# Chapter 05 — Presence & Typing Indicators

This chapter builds on the real-time chat app from Chapter 04. The goal was to make the chat feel more alive by showing who's online and who's currently typing.

## What I implemented

- Online users list
- Presence tracking using a `Map` and `Set`
- Multiple tabs/devices using the same username
- Room-based typing indicators
- Animated typing indicator UI
- Automatic stop-typing detection after 2 seconds of inactivity

## Tech Stack

- React
- Node.js
- Express
- Socket.IO

## How Presence Works

Instead of tracking a username against a single socket ID, the backend tracks each username against a `Set` of socket IDs.

This allows the same user to connect from multiple tabs without appearing multiple times in the online users list.

When a socket disconnects, only that socket ID is removed. The username is removed from the online users list only when no connections remain.

## Typing Indicators

Typing events are sent only to users in the same room. The sender doesn't receive their own typing indicator.

The frontend also uses a 2-second inactivity timer to automatically emit `stop-typing` when someone pauses typing.

## What I Tested

- Online users appearing and disappearing
- Multiple tabs using the same username
- Disconnecting one tab without removing the user from presence
- Typing indicators between users in the same room
- Typing indicator disappearing after inactivity
- Clearing the input and sending a message stopping the indicator

## Folder Structure

```text
05-presence-and-typing/
├── backend/
└── frontend/
```

## Next Chapter

Chapter 06 — Authentication, Security & Reconnection

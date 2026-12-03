I’ll structure this as a practical Redis course for Scenario Lab, beginning with the mental model and a small MERN integration. I’ll first verify the current Redis setup and command behavior from official documentation, then provide a GitHub-ready chapter structure, README content, notes, and runnable starter code.The course will use MongoDB as Scenario Lab’s durable source of truth and Redis for fast, temporary, coordination-oriented data. I’m starting with a repository structure that can grow chapter by chapter, then I’ll give you a complete first chapter with setup, a runnable Node example, exercises, and recruiter-facing documentation.# Redis Course for Scenario Lab

We will learn Redis as it applies to your MERN project, not as isolated theory.

Scenario Lab needs two different kinds of storage:

- **MongoDB:** durable application data such as users, scenarios, conversation transcripts, scores, and feedback.
- **Redis:** fast temporary data such as active practice sessions, cached scenario data, counters, rate limits, and short-lived state.

MongoDB stores BSON documents and is designed as a document database. Redis provides native data structures such as strings, hashes, and lists that applications can use for caching, queues, counters, and session data. ([mongodb.com](https://www.mongodb.com/docs/v8.0/core/document/?utm_source=openai))

We will build the learning repository at:

```text
/conceptuallearning/redis/
```

## Course Roadmap

| Chapter | Topic | Scenario Lab Use Case |
|---|---|---|
| 01 | What Redis is | Understand where Redis fits in the architecture |
| 02 | Memory vs disk and key-value storage | Understand why Redis is fast and how keys work |
| 03 | TTL, cache, database, and temporary data | Cache scenario prompts and expire inactive practice state |
| 04 | Counters and rate limiting | Limit AI requests and count practice attempts |
| 05 | Redis Strings | Store cached JSON, flags, tokens, and counters |
| 06 | Redis Hashes | Store active practice session fields |
| 07 | Redis Lists | Store recent events or simple processing queues |
| 08 | Redis in Scenario Lab | Combine Redis and MongoDB in an Express API |

This response contains the complete starting lesson and the GitHub-ready repository structure. We will expand the later chapters step by step rather than dumping disconnected theory.

# Chapter 01: What Redis Is

## Learning Goals

After this chapter, you should be able to:

- Explain Redis in simple technical language.
- Explain why Redis can exist alongside MongoDB.
- Understand memory versus disk at a practical level.
- Connect Redis to Scenario Lab.
- Install Redis locally.
- Connect a Node.js application to Redis.
- Store and retrieve basic data.

## What Is Redis?

Redis is a server that stores data in memory and lets your application read or modify that data using commands.

A simple Redis operation looks like this:

```text
SET scenario:interview:status active
GET scenario:interview:status
```

The result is:

```text
active
```

The important idea is:

```text
key -> value
```

Example:

```text
scenario:interview:status -> active
```

Redis is more than a simple key-value store. The value can use different data structures, including:

- String
- Hash
- List
- Set
- Sorted set
- Stream
- JSON, depending on the Redis product and configuration

For this course, we will focus on:

- Strings
- Hashes
- Lists

Redis officially describes itself as a data structure server. Its data structures are used for caching, queues, event processing, counters, and other application patterns. ([redis.io](https://redis.io/docs/latest/develop/data-types/?utm_source=openai))

## Redis in One Sentence

> Redis is a fast data structure server commonly used for temporary, frequently accessed, or shared application state.

## Scenario Lab Example

Imagine a user starts an interview practice session.

Your application may need to temporarily store:

```json
{
  "sessionId": "session_abc123",
  "userId": "user_42",
  "scenarioId": "customer-escalation",
  "status": "active",
  "currentQuestion": 2,
  "startedAt": "2026-09-12T10:00:00.000Z"
}
```

This information is useful while the session is active, but it may not need to be stored permanently in MongoDB.

Redis is a good place for this temporary state:

```text
practice-session:session_abc123
```

The key points to the current session data.

After the practice session ends, you can save the final result to MongoDB:

```json
{
  "userId": "user_42",
  "scenarioId": "customer-escalation",
  "transcript": [],
  "score": 84,
  "feedback": {},
  "completedAt": "2026-09-12T10:30:00.000Z"
}
```

The division is:

```text
Redis  -> active and temporary practice state
MongoDB -> permanent practice history
```

# Why Is Redis Used Alongside MongoDB?

Redis and MongoDB solve different problems.

## MongoDB’s Role

MongoDB is appropriate for data that your application should keep:

```text
users
scenarios
conversation transcripts
AI feedback
practice history
scores
subscriptions
```

MongoDB uses documents that can contain nested objects and arrays, which is useful for storing Scenario Lab’s structured application data. ([mongodb.com](https://www.mongodb.com/docs/v8.0/core/document/?utm_source=openai))

## Redis’s Role

Redis is appropriate for data that should be:

```text
fast to read
fast to update
temporary
automatically expired
shared between application servers
used for counters or limits
```

Examples:

```text
active practice session
cached scenario prompt
AI request counter
rate-limit counter
currently connected user
recent conversation events
```

## Comparison

| Requirement | MongoDB | Redis |
|---|---|---|
| Store completed feedback permanently | Good choice | Usually not the primary choice |
| Store user profile | Good choice | Could cache a copy |
| Store active session state | Possible | Very suitable |
| Store temporary cache | Possible, but not ideal | Very suitable |
| Automatic expiration | Possible with TTL indexes | Built into key expiration |
| Increment a counter quickly | Possible | Very suitable |
| Share temporary state across servers | Possible | Very suitable |
| Store long-term conversation history | Good choice | Usually not the primary choice |

Redis provides key expiration using TTL. When the TTL reaches zero, Redis removes the key automatically. ([redis.io](https://redis.io/docs/latest/develop/using-commands/keyspace/?utm_source=openai))

## Scenario Lab Architecture

```text
React frontend
      |
      v
Express API
      |
      |---- MongoDB
      |       |
      |       |---- Users
      |       |---- Scenarios
      |       |---- Conversation history
      |       |---- AI feedback
      |
      |---- Redis
              |
              |---- Active practice sessions
              |---- Cache
              |---- Rate limits
              |---- Counters
              |---- Temporary conversation state
```

## Important Rule

Do not automatically put everything in Redis.

Ask:

> If Redis loses this data, can the application recreate it or retrieve it from MongoDB?

If the answer is yes, Redis may be appropriate.

If the answer is no, MongoDB or another durable database should probably be the source of truth.

Redis supports persistence using mechanisms such as RDB snapshots and AOF logs, but Redis is often used for temporary or fast-access data. Persistence configuration is a separate production concern. ([redis.io](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/?utm_source=openai))

# Memory Versus Disk

## Memory

Memory means RAM.

RAM is fast, but it is limited and more expensive than disk storage.

Redis keeps its active dataset in memory, which is one reason it can respond quickly. Redis can also be configured with persistence options that write data to disk. ([redis.io](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/?utm_source=openai))

## Disk

Disk storage is slower than RAM but is designed for durable storage.

MongoDB stores application data durably. Redis can also persist data, but for our initial Scenario Lab use cases, we will treat Redis as a fast supporting service rather than the primary permanent database.

## Scenario Lab Analogy

Think of Scenario Lab’s data in two locations:

```text
MongoDB = the official record of a user’s completed practice
Redis   = the active workspace for what the user is doing right now
```

For example:

```text
MongoDB:
- User has completed 38 interview practices
- Average score is 82
- Previous feedback exists

Redis:
- User is currently answering question 3
- Session expires after 30 minutes of inactivity
- User has made 4 AI requests in the current minute
```

# Key-Value Storage

A Redis key should describe the data clearly.

Poor key:

```text
data1
```

Better key:

```text
practice-session:session_abc123
```

Good key names make debugging easier.

## Recommended Key Naming Style

Use colon-separated names:

```text
resource:identifier:property
```

Examples for Scenario Lab:

```text
practice-session:session_abc123
practice-session:session_abc123:status
scenario:customer-escalation
user:user_42:ai-requests
rate-limit:user_42:ai-feedback
```

## Key Naming Guidelines

Use:

```text
practice-session:session_abc123
```

Avoid:

```text
session
```

The first key is safer because it describes:

- What the data represents.
- Which specific session it belongs to.
- How it fits into the application.

Redis keys are strings, and Redis values can use different native data types. ([redis.io](https://redis.io/docs/latest/develop/data-types/strings/?utm_source=openai))

# Setup

## Requirements

You need:

- Node.js
- npm
- Docker Desktop, or a local Redis installation
- A MERN project or a separate learning folder

You do not need an API key to run Redis locally.

For a hosted Redis provider, you will receive a connection URL and usually authentication credentials. Those credentials belong in environment variables and should never be committed to GitHub.

## Start Redis with Docker

Docker is the simplest setup for this course.

```bash
docker run -d \
  --name scenario-lab-redis \
  -p 6379:6379 \
  redis
```

The official Redis installation documentation lists Docker as a quick-start option and exposes Redis on port `6379` in the standard example. ([redis.io](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/?utm_source=openai))

Check that the container is running:

```bash
docker ps
```

Test Redis directly:

```bash
docker exec -it scenario-lab-redis redis-cli ping
```

Expected output:

```text
PONG
```

You can also open the Redis command line:

```bash
docker exec -it scenario-lab-redis redis-cli
```

Then run:

```text
SET scenario:demo:status active
GET scenario:demo:status
```

Expected result:

```text
"active"
```

Exit the Redis CLI:

```text
exit
```

## Install the Node.js Redis Client

The recommended Redis client for Node.js is `node-redis`. Install it with npm: ([redis.io](https://redis.io/docs/latest/develop/clients/nodejs/?utm_source=openai))

```bash
npm install redis dotenv
```

## Environment Variables

Create a `.env` file:

```env
REDIS_URL=redis://localhost:6379
```

Create a `.env.example` file for GitHub:

```env
REDIS_URL=redis://localhost:6379
```

Do not commit the real `.env` file.

# GitHub Repository Structure

Create this structure:

```text
conceptuallearning/
└── redis/
    ├── README.md
    ├── .gitignore
    ├── .env.example
    ├── package.json
    └── chapters/
        ├── 01-what-is-redis/
        │   ├── README.md
        │   └── code/
        │       └── basic.js
        ├── 02-memory-disk-key-value/
        │   └── README.md
        ├── 03-ttl-cache-session-data/
        │   └── README.md
        ├── 04-counters-rate-limiting/
        │   └── README.md
        ├── 05-strings/
        │   └── README.md
        ├── 06-hashes/
        │   └── README.md
        ├── 07-lists/
        │   └── README.md
        └── 08-scenario-lab-integration/
            └── README.md
```

# Root `README.md`

```md
# Redis Learning for Scenario Lab

This repository documents my practical Redis learning journey while building Scenario Lab, an AI-powered real-time conversation practice platform.

Scenario Lab helps users practice:

- Interviews
- Negotiations
- Sales conversations
- Customer-handling situations
- Communication scenarios

## Why Redis Is Used in Scenario Lab

MongoDB is used for durable application data such as users, scenarios, conversation history, scores, and AI feedback.

Redis is used for fast and temporary application state such as:

- Active practice sessions
- Cached scenario data
- Request counters
- Rate limiting
- Temporary conversation state
- Recent events

## Learning Goals

By completing this repository, I aim to understand:

- Redis concepts
- Key-value storage
- Memory versus disk
- TTL and key expiration
- Cache-aside patterns
- Session-like temporary data
- Counters
- Rate limiting
- Redis Strings
- Redis Hashes
- Redis Lists
- Redis integration with Node.js and Express

## Course Chapters

| Chapter | Topic |
|---|---|
| 01 | What Redis is and why it exists alongside MongoDB |
| 02 | Memory, disk, and key-value storage |
| 03 | TTL, caching, database responsibilities, and temporary data |
| 04 | Counters and rate limiting |
| 05 | Redis Strings |
| 06 | Redis Hashes |
| 07 | Redis Lists |
| 08 | Redis integration in Scenario Lab |

## Local Setup

Start Redis with Docker:

```bash
docker run -d --name scenario-lab-redis -p 6379:6379 redis
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
REDIS_URL=redis://localhost:6379
```

Run the first chapter example:

```bash
node chapters/01-what-is-redis/code/basic.js
```

## Important Design Rule

MongoDB remains the source of truth for permanent application data.

Redis is used for fast, temporary, cached, or coordination-related data.

## Author Notes

This repository contains explanations, commands, code examples, design decisions, and Scenario Lab use cases.
```

# `.gitignore`

```gitignore
node_modules/
.env
.DS_Store
npm-debug.log*
```

# `.env.example`

```env
REDIS_URL=redis://localhost:6379
```

# Chapter 01 `README.md`

```md
# Chapter 01: What Redis Is

## Goal

Understand Redis and identify where it fits in a MERN application.

## Simple Definition

Redis is a fast data structure server that stores data using keys and values.

Example:

```text
practice-session:session_abc123 -> active
```

## Redis and MongoDB

MongoDB stores durable application data:

- Users
- Scenarios
- Conversation history
- AI feedback
- Scores

Redis stores fast or temporary data:

- Active practice sessions
- Cached scenario prompts
- Request counters
- Rate limits
- Temporary conversation state

## Scenario Lab Example

When a user starts a practice session:

1. Store the active session state in Redis.
2. Let the user continue the conversation.
3. Update the session as the user answers.
4. Save the completed transcript and feedback in MongoDB.
5. Let Redis remove inactive session state using TTL.

## Key Naming

Use descriptive names:

```text
practice-session:session_abc123
scenario:customer-escalation
rate-limit:user_42:ai-feedback
```

Avoid vague names:

```text
data1
session
temp
```

## Main Takeaway

Redis is not automatically a replacement for MongoDB.

Redis is a fast supporting service that is especially useful for temporary, frequently accessed, and shared application state.
```

# Chapter 01 Code

Create:

```text
chapters/01-what-is-redis/code/basic.js
```

```js
import "dotenv/config";
import { createClient } from "redis";

const redis = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redis.on("error", (error) => {
  console.error("Redis Client Error:", error);
});

async function main() {
  await redis.connect();

  console.log("Connected to Redis");

  const statusKey = "scenario:demo:status";

  await redis.set(statusKey, "active", {
    EX: 60,
  });

  const status = await redis.get(statusKey);

  console.log("Scenario status:", status);

  const practiceSessionKey = "practice-session:demo-session";

  await redis.hSet(practiceSessionKey, {
    userId: "user_42",
    scenarioId: "customer-escalation",
    status: "active",
    currentQuestion: "1",
  });

  await redis.expire(practiceSessionKey, 300);

  const practiceSession = await redis.hGetAll(practiceSessionKey);
  const practiceSessionTtl = await redis.ttl(practiceSessionKey);

  console.log("Practice session:", practiceSession);
  console.log("Practice session TTL:", practiceSessionTtl);

  const eventsKey = "practice-session:demo-session:events";

  await redis.lPush(
    eventsKey,
    JSON.stringify({
      type: "session_started",
      createdAt: new Date().toISOString(),
    }),
  );

  await redis.lPush(
    eventsKey,
    JSON.stringify({
      type: "question_displayed",
      questionNumber: 1,
      createdAt: new Date().toISOString(),
    }),
  );

  const events = await redis.lRange(eventsKey, 0, -1);

  console.log("Practice events:");

  for (const event of events) {
    console.log(JSON.parse(event));
  }

  await redis.del(statusKey, practiceSessionKey, eventsKey);

  await redis.quit();

  console.log("Disconnected from Redis");
}

main().catch(async (error) => {
  console.error(error);

  if (redis.isOpen) {
    await redis.quit();
  }

  process.exitCode = 1;
});
```

This example demonstrates the three data structures we will study:

```text
String -> scenario status
Hash   -> active practice session
List   -> practice session events
```

The `node-redis` package supports connecting from Node.js and using commands such as `set`, `get`, `hSet`, and `hGetAll`. ([redis.io](https://redis.io/docs/latest/develop/clients/nodejs/?utm_source=openai))

## Run the Example

From the Redis learning directory:

```bash
node chapters/01-what-is-redis/code/basic.js
```

Expected output will look similar to:

```text
Connected to Redis
Scenario status: active
Practice session: {
  userId: 'user_42',
  scenarioId: 'customer-escalation',
  status: 'active',
  currentQuestion: '1'
}
Practice session TTL: 299
Practice events:
{
  type: 'question_displayed',
  questionNumber: 1,
  createdAt: '...'
}
{
  type: 'session_started',
  createdAt: '...'
}
Disconnected from Redis
```

The list order is reversed because `LPUSH` adds each new element to the beginning of the list.

# What the Code Demonstrates

## String

```js
await redis.set("scenario:demo:status", "active");
```

A String is useful for:

```text
active/inactive flags
cached JSON
tokens
simple values
counters
```

## Hash

```js
await redis.hSet("practice-session:demo-session", {
  userId: "user_42",
  scenarioId: "customer-escalation",
  status: "active",
});
```

A Hash is useful when one Redis key represents an object with multiple fields.

This is a good fit for an active practice session.

## List

```js
await redis.lPush("practice-session:demo-session:events", event);
```

A List is useful for ordered values.

This can represent:

```text
recent practice events
simple processing items
conversation event history
```

Redis Lists are ordered sequences and are efficient for adding or removing elements from the beginning or end. ([redis.io](https://redis.io/docs/latest/develop/data-types/lists/?utm_source=openai))

# What Is TTL?

TTL means:

```text
Time To Live
```

TTL answers:

> How many seconds should this key remain available?

Example:

```js
await redis.set("scenario:demo:status", "active", {
  EX: 60,
});
```

This key expires after 60 seconds.

You can inspect the remaining TTL:

```js
const ttl = await redis.ttl("scenario:demo:status");
console.log(ttl);
```

You can also apply expiration after creating a key:

```js
await redis.expire("practice-session:demo-session", 300);
```

Redis key expiration is useful for temporary data because Redis can remove expired keys without your application manually deleting every old record. ([redis.io](https://redis.io/docs/latest/develop/using-commands/keyspace/?utm_source=openai))

# Scenario Lab Use Cases

## Active Practice Session

```text
practice-session:session_abc123
```

Contains:

```text
userId
scenarioId
status
currentQuestion
lastActivityAt
```

Expiration:

```text
30 minutes
```

## Cached Scenario Prompt

```text
scenario-prompt:customer-escalation
```

Value:

```json
{
  "title": "Customer Escalation",
  "difficulty": "intermediate",
  "systemPrompt": "..."
}
```

Expiration:

```text
10 minutes
```

If the key expires, the API can load the scenario from MongoDB and cache it again.

## AI Request Counter

```text
ai-requests:user_42:2026-09-12T10:30
```

Value:

```text
5
```

This can help control expensive AI provider requests.

## Rate Limit

```text
rate-limit:user_42:ai-feedback
```

Value:

```text
12
```

When the count reaches the allowed limit, the API rejects additional requests until the time window expires.

Redis documents `INCR` and `EXPIRE` as building blocks for fixed-window rate limiting. ([redis.io](https://redis.io/docs/latest/develop/use-cases/rate-limiter/?utm_source=openai))

# Exercises

Complete these before moving to Chapter 02.

## Exercise 1

Change the status value:

```js
await redis.set(statusKey, "paused", {
  EX: 60,
});
```

Print the result.

## Exercise 2

Add a new hash field:

```js
lastActivityAt: new Date().toISOString()
```

Print the session again.

## Exercise 3

Change the session TTL from five minutes to ten minutes.

## Exercise 4

Add a third event:

```json
{
  "type": "answer_submitted",
  "questionNumber": 1
}
```

Print all events.

## Exercise 5

Use the Redis CLI to inspect the keys:

```bash
docker exec -it scenario-lab-redis redis-cli
```

Then run:

```text
KEYS *
```

The example deletes its keys before exiting, so to inspect them manually, temporarily remove this code:

```js
await redis.del(statusKey, practiceSessionKey, eventsKey);
```

Do not use `KEYS *` in production on a large Redis database. We will discuss safer inspection patterns later.

# Chapter README Roadmap

The following files are the planned GitHub-facing descriptions for the remaining chapters.

## `chapters/02-memory-disk-key-value/README.md`

```md
# Chapter 02: Memory, Disk, and Key-Value Storage

This chapter explains why Redis is fast, how memory differs from disk, and how keys identify values.

Scenario Lab examples:

- Active session state in Redis
- Permanent practice history in MongoDB
- Descriptive Redis key naming
- Choosing whether data belongs in Redis or MongoDB

Main question:

> If Redis loses this value, can the application rebuild it or load it from MongoDB?
```

## `chapters/03-ttl-cache-session-data/README.md`

```md
# Chapter 03: TTL, Cache, and Session-Like Data

This chapter explains time-to-live, expiration, cache-aside behavior, and temporary session data.

Scenario Lab examples:

- Cache a scenario prompt for ten minutes
- Expire inactive practice sessions after thirty minutes
- Refresh a session TTL when the user sends a message
- Load missing cache data from MongoDB

Main pattern:

1. Check Redis.
2. If data exists, return it.
3. If data is missing, read MongoDB.
4. Store the result in Redis with a TTL.
5. Return the result.
```

## `chapters/04-counters-rate-limiting/README.md`

```md
# Chapter 04: Counters and Rate Limiting

This chapter explains atomic counters, request windows, and protecting expensive APIs.

Scenario Lab examples:

- Limit AI feedback requests per user
- Count messages in a practice session
- Count completed scenarios
- Prevent abusive requests from increasing AI costs

Main commands:

- INCR
- EXPIRE
- TTL
```

## `chapters/05-strings/README.md`

```md
# Chapter 05: Redis Strings

This chapter explains the basic Redis String type.

Scenario Lab examples:

- Store a status flag
- Store cached JSON
- Store a temporary token
- Store numeric counters
- Use expiration with SET

Main commands:

- SET
- GET
- DEL
- INCR
- DECR
- EXPIRE
- TTL
```

## `chapters/06-hashes/README.md`

```md
# Chapter 06: Redis Hashes

This chapter explains Hashes as field-value records.

Scenario Lab examples:

- Store active practice session fields
- Update current question without replacing the entire object
- Track session status and timestamps
- Store lightweight user presence data

Main commands:

- HSET
- HGET
- HGETALL
- HINCRBY
- HDEL
```

## `chapters/07-lists/README.md`

```md
# Chapter 07: Redis Lists

This chapter explains ordered Redis Lists and their use in application workflows.

Scenario Lab examples:

- Store recent practice events
- Build a simple conversation event queue
- Keep the latest ten events
- Add items from one side and remove them from the other

Main commands:

- LPUSH
- RPUSH
- LPOP
- RPOP
- LRANGE
- LTRIM
```

## `chapters/08-scenario-lab-integration/README.md`

```md
# Chapter 08: Redis Integration in Scenario Lab

This chapter combines Redis with Express, MongoDB, and the Scenario Lab API.

Planned features:

- Redis connection module
- Cache middleware
- Active practice session service
- Rate-limit middleware
- Scenario prompt cache
- Redis health-check endpoint
- MongoDB fallback when cache data is missing
- Tests for expiration and rate limiting

Target architecture:

React -> Express API -> Redis for fast temporary state
                    -> MongoDB for durable application data
```

# Git Commands

After creating the files:

```bash
cd conceptuallearning/redis
npm init -y
npm install redis dotenv
git add .
git commit -m "Add Redis fundamentals and Scenario Lab examples"
git push
```

Before committing, confirm that `.env` is ignored:

```bash
git status
```

You should see `.env.example`, but not `.env`.

# What You Should Understand Now

You should now be able to explain Redis like this in an interview:

> Redis is an in-memory data structure server that I use alongside MongoDB when I need fast access to temporary or frequently accessed data. In my Scenario Lab project, MongoDB remains the source of truth for users, scenarios, transcripts, and feedback. Redis handles active practice sessions, cached scenario prompts, counters, and rate limiting. I use TTL to automatically remove temporary data such as inactive sessions and short-lived cache entries.

That explanation demonstrates more than knowing `SET` and `GET`. It shows that you understand:

- Storage responsibility.
- Data lifetime.
- Performance requirements.
- Practical Redis use cases.
- Redis integration within a real application.

The next chapter is **Memory vs Disk and Key-Value Storage**, followed by a practical cache-aside implementation for Scenario Lab.
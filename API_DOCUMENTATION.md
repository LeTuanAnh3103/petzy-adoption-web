# Pet Adoption Project - Complete API Documentation

## 🏗️ Architecture Overview

```
Client (React - Frontend)
    ↓
Express Server (Node.js - Backend)
    ├─ REST API (Port 3000)
    ├─ Socket.IO (Real-time Chat)
    └─ Rate Limiting (DDoS Protection)

MongoDB (Database)
    └─ Collections: users, pets, conversations, messages, etc.

Flask AI Service (Python - Port 5001)
    ├─ /moderate → Content Moderation (SVM Model)
    └─ /recommend → Pet Recommendation
```

---

## 📡 API Base URL

```
Local:  http://localhost:3000/api
Production: https://petzy-production.onrender.com/api
```

---

## 🔐 Authentication Routes

### `POST /api/auth/register`

Register a new user

```javascript
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "123abc",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### `POST /api/auth/login`

Login user

```javascript
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### `GET /api/auth/me`

Get current user (Protected)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "_id": "123abc",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "user" | "admin"
}
```

---

## 🐾 Pet Routes

### `GET /api/pets`

Get all approved pets (Public)

```javascript
Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)
- sort: "newest" | "oldest" | "featured"
- breed: string (filter by breed)
- species: "dog" | "cat"

Response:
{
  "success": true,
  "data": [
    {
      "_id": "pet123",
      "name": "Bella",
      "species": "dog",
      "breed": "Golden Retriever",
      "age": "2 years",
      "image": "url",
      "status": "Available for adoption",
      "owner": { ... }
    }
  ],
  "total": 45,
  "page": 1,
  "pages": 5
}
```

### `POST /api/pets`

Create new pet post (Protected - Rate Limited)

```javascript
Headers:
  Authorization: Bearer <token>
  Content-Type: multipart/form-data

Form Data:
{
  "name": "Bella",
  "species": "dog",
  "breed": "Golden Retriever",
  "sex": "female",
  "age": "2 years",
  "neuter": true,
  "description": "Very friendly and playful",
  "image": <file>
}

Response:
{
  "success": true,
  "pet": { ... }
}

Rate Limit: 5 posts per 24 hours
```

### `GET /api/pets/:id`

Get pet details (Public)

```javascript
Response:
{
  "success": true,
  "pet": {
    "_id": "pet123",
    "name": "Bella",
    "species": "dog",
    "breed": "Golden Retriever",
    "age": "2 years",
    "sex": "female",
    "neuter": true,
    "description": "Very friendly and playful",
    "image": "url",
    "status": "Available for adoption",
    "owner": { ... },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### `GET /api/pets/myposts`

Get your own pet posts (Protected)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "pets": [ ... ]
}
```

### `PUT /api/pets/:id`

Update your pet post (Protected)

```javascript
Headers:
  Authorization: Bearer <token>
  Content-Type: multipart/form-data

Form Data: (same as POST, optional fields)
{
  "name": "Bella",
  "description": "Updated description",
  "image": <file> (optional)
}

Response:
{
  "success": true,
  "pet": { ... }
}
```

### `PUT /api/pets/:id/mark-adopted`

Mark pet as adopted (Protected)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Pet marked as adopted"
}
```

---

## 💬 Chat Routes

### `GET /api/chat`

Get all conversations for current user (Protected)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "conversations": [
    {
      "_id": "conv123",
      "participants": [{ ... }, { ... }],
      "lastMessage": "text",
      "lastMessageTime": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### `POST /api/chat`

Create or get conversation (Protected)

```javascript
Headers: Authorization: Bearer <token>

Request:
{
  "participantId": "user456"
}

Response:
{
  "success": true,
  "conversation": { ... }
}
```

### `GET /api/chat/:conversationId`

Get conversation messages (Protected)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "messages": [
    {
      "_id": "msg123",
      "conversationId": "conv123",
      "sender": { ... },
      "text": "Hello!",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### `POST /api/chat/:conversationId/message`

Send message (Protected - Rate Limited)

```javascript
Headers: Authorization: Bearer <token>

Request:
{
  "text": "Hello, I'm interested in this pet!"
}

Response:
{
  "success": true,
  "message": { ... }
}

Rate Limit: 50 messages per 5 minutes
```

---

## ❓ Q&A Routes

### `GET /api/qa`

Get all questions (Public)

```javascript
Query Parameters:
- page: number
- sort: "newest" | "mostUpvoted"

Response:
{
  "success": true,
  "questions": [
    {
      "_id": "q123",
      "title": "How to care for a puppy?",
      "content": "...",
      "author": { ... },
      "upvotes": 15,
      "answers": 5,
      "createdAt": "..."
    }
  ]
}
```

### `POST /api/qa`

Post a question (Protected - Rate Limited)

```javascript
Headers: Authorization: Bearer <token>

Request:
{
  "title": "How to care for a puppy?",
  "content": "I just got a puppy..."
}

Response:
{
  "success": true,
  "question": { ... }
}

Rate Limit: 5 questions per 24 hours
```

### `GET /api/qa/:questionId`

Get question with answers (Public)

```javascript
Response:
{
  "success": true,
  "question": {
    "_id": "q123",
    "title": "...",
    "content": "...",
    "author": { ... },
    "upvotes": 15,
    "answers": [
      {
        "_id": "a123",
        "content": "...",
        "author": { ... },
        "upvotes": 8
      }
    ]
  }
}
```

### `POST /api/qa/:questionId/answer`

Post an answer (Protected)

```javascript
Headers: Authorization: Bearer <token>

Request:
{
  "content": "You should feed them 3-4 times daily..."
}

Response:
{
  "success": true,
  "answer": { ... }
}
```

### `POST /api/qa/:questionId/upvote`

Upvote a question (Protected - Rate Limited)

```javascript
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "upvotes": 16
}

Rate Limit: Prevents duplicate votes
```

---

## 📚 Care Guide Routes

### `GET /api/care-guides`

Get all care guides (Public)

```javascript
Query Parameters:
- species: "dog" | "cat"
- topic: "feeding" | "health" | "training"

Response:
{
  "success": true,
  "guides": [
    {
      "_id": "guide123",
      "title": "How to Feed Your Dog",
      "content": "...",
      "species": "dog",
      "topic": "feeding",
      "author": { ... }
    }
  ]
}
```

### `POST /api/care-guides`

Create care guide (Admin Only)

```javascript
Headers: Authorization: Bearer <admin_token>

Request:
{
  "title": "How to Feed Your Dog",
  "content": "...",
  "species": "dog",
  "topic": "feeding"
}

Response:
{
  "success": true,
  "guide": { ... }
}
```

---

## 📝 Feedback Routes

### `POST /api/feedback`

Submit feedback (Protected - Rate Limited)

```javascript
Headers: Authorization: Bearer <token>

Request:
{
  "type": "bug" | "feature" | "general",
  "title": "Bug: Login not working",
  "message": "...",
  "email": "user@example.com"
}

Response:
{
  "success": true,
  "message": "Feedback received"
}

Rate Limit: 5 per 24 hours
```

---

## 🤖 AI Services (Python Flask - Port 5001)

### `POST /moderate`

Content moderation check

```javascript
Request:
{
  "text": "Some comment text"
}

Response:
{
  "is_toxic": false,
  "score": 0.15  // 0-1, higher = more toxic
}
```

### `POST /recommend`

Get pet recommendations

```javascript
Request:
{
  "pet_id": "pet123"
}

Response:
{
  "recommended_ids": ["pet456", "pet789", ...]
}
```

---

## 👨‍💼 Admin Routes

### `GET /api/admin/pending-pets`

Get pending pet approvals (Admin Only)

```javascript
Headers: Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "pets": [ ... ]
}
```

### `POST /api/admin/pets/:id/approve`

Approve a pet (Admin Only)

```javascript
Headers: Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Pet approved"
}
```

### `POST /api/admin/pets/:id/reject`

Reject a pet (Admin Only)

```javascript
Headers: Authorization: Bearer <admin_token>

Request:
{
  "reason": "Violates guidelines"
}

Response:
{
  "success": true,
  "message": "Pet rejected"
}
```

---

## 🔄 How Moderation Works (Integration with AI)

When user posts a comment or pet description:

```
1. Frontend sends text to backend
   POST /api/pets (with description)

2. Backend calls Python AI Service
   POST http://localhost:5001/moderate
   {
     "text": "user's comment"
   }

3. Flask returns:
   {
     "is_toxic": true/false,
     "score": 0.0-1.0
   }

4. Backend decides:
   - if score > 0.75 OR is_toxic = true → BLOCK & HIDE
   - else → APPROVE & SHOW

5. Response to frontend:
   {
     "success": true/false,
     "message": "Post rejected: Violates community guidelines"
   }
```

---

## 📊 Rate Limiting Breakdown

| Endpoint                  | Limit | Window     |
| ------------------------- | ----- | ---------- |
| POST /api/auth/login      | 5     | 30 minutes |
| POST /api/auth/register   | 5     | 30 minutes |
| POST /api/pets            | 5     | 24 hours   |
| POST /api/qa              | 5     | 24 hours   |
| POST /api/chat/\*/message | 50    | 5 minutes  |
| POST /api/feedback        | 5     | 24 hours   |
| General API               | 100   | 15 minutes |

---

## 🔑 Authentication Header Format

All protected endpoints require:

```
Authorization: Bearer <your_jwt_token>
```

Example:

```javascript
fetch("http://localhost:3000/api/pets/myposts", {
  headers: {
    Authorization: "Bearer eyJhbGciOiJIUzI1NiIs...",
  },
});
```

---

## 📱 How to Use in Frontend (React)

```javascript
// Example: Create pet post
const createPet = async (formData) => {
  const response = await fetch("/api/pets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData, // multipart/form-data with image
  });

  const data = await response.json();
  if (data.success) {
    console.log("Pet created:", data.pet);
  }
};

// Example: Get all pets
const getPets = async () => {
  const response = await fetch("/api/pets?species=dog&page=1");
  const data = await response.json();
  return data.data; // array of pets
};

// Example: Moderate comment
const moderateComment = async (text) => {
  const response = await fetch("http://localhost:5001/moderate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  const result = await response.json();
  return result.is_toxic; // true/false
};
```

---

## 🚀 Comparison with FastAPI

| Aspect             | Express (This Project)   | FastAPI                         |
| ------------------ | ------------------------ | ------------------------------- |
| **Framework**      | Node.js                  | Python                          |
| **Language**       | JavaScript               | Python                          |
| **Type Hints**     | No native support        | Full support                    |
| **Documentation**  | Manual                   | Auto-generated Swagger          |
| **Performance**    | Very fast                | Very fast                       |
| **Learning Curve** | Moderate                 | Moderate                        |
| **Database**       | MongoDB                  | Any (PostgreSQL, MongoDB, etc.) |
| **Real-time**      | Socket.IO                | WebSockets                      |
| **AI Integration** | Flask service (separate) | Can integrate directly          |

**This project uses:**

- **Express** for main API (REST)
- **Flask** for AI services (Moderation, Recommendation)
- **Socket.IO** for real-time chat

This is a **hybrid architecture** - best of both worlds! 🎯

---

## 📞 Testing API Endpoints

### Using cURL

```bash
# Get all pets
curl http://localhost:3000/api/pets

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get user data (with token)
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman

1. Import collection from backend folder
2. Set variables: `base_url = http://localhost:3000/api`
3. After login, auto-sets token in headers
4. Test each endpoint

### Using Thunder Client (VS Code)

1. Install extension
2. Create requests in same structure as cURL
3. Organize by folder (Auth, Pets, Chat, etc.)

---

**Status:** ✅ Fully documented
**Last Updated:** Dec 11, 2025

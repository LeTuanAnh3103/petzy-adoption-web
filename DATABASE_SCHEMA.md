# Sơ đồ Mối Quan Hệ Cơ Sở Dữ Liệu (ERD)

## Pet Adoption System

### 📊 Danh sách Collections

```
┌─────────────────────────────────────────────────────┐
│                   pet_adoption_db                    │
├─────────────────────────────────────────────────────┤
│  Collections:                                        │
│  1. users (8)                                        │
│  2. pets (140)                                       │
│  3. questions                                        │
│  4. answers                                          │
│  5. conversations                                    │
│  6. messages                                         │
│  7. reports                                          │
│  8. feedbacks                                        │
│  9. careguides                                       │
│  10. tags                                            │
└─────────────────────────────────────────────────────┘
```

---

### 📈 Mối Quan Hệ Chi Tiết

```
                           ┌─────────────┐
                           │   USERS     │
                           ├─────────────┤
                           │ _id         │ (PK)
                           │ email       │
                           │ password    │
                           │ role        │
                           │ avatar_url  │
                           │ phone       │
                           │ address     │
                           └─────────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
                ▼                ▼                ▼
        ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
        │    PETS      │  │ CONVERSATIONS│  │ QUESTIONS    │
        ├──────────────┤  ├──────────────┤  ├──────────────┤
        │ _id (PK)     │  │ _id (PK)     │  │ _id (PK)     │
        │ name         │  │ participants │  │ title        │
        │ breed        │  │   [users]    │  │ content      │
        │ species      │  │ pet (FK)     │  │ author (FK)  │
        │ image_url    │  │ createdAt    │  │ tags[]       │
        │ ownerName    │  │ updatedAt    │  │ status       │
        │ email (FK)   │  └──────────────┘  └──────────────┘
        │ phone        │         │                  │
        └──────────────┘         │                  ▼
                │                │          ┌──────────────┐
                │                │          │   ANSWERS    │
                │                │          ├──────────────┤
                │                ▼          │ _id (PK)     │
                │        ┌──────────────┐   │ question(FK) │
                │        │   MESSAGES   │   │ author (FK)  │
                │        ├──────────────┤   │ content      │
                │        │ _id (PK)     │   │ upvotes      │
                │        │ conversation │   │ status       │
                │        │   (FK)       │   └──────────────┘
                │        │ sender (FK)  │
                │        │ content      │
                │        └──────────────┘
                │
                ▼
        ┌──────────────┐
        │   REPORTS    │
        ├──────────────┤
        │ _id (PK)     │
        │ pet (FK)     │
        │ reported_by  │
        │   (FK)       │
        │ reason       │
        │ status       │
        └──────────────┘

        ┌──────────────┐      ┌──────────────┐
        │  FEEDBACKS   │      │  CAREGUIDES  │
        ├──────────────┤      ├──────────────┤
        │ _id (PK)     │      │ _id (PK)     │
        │ user (FK)    │      │ title        │
        │ content      │      │ content      │
        │ rating       │      │ species      │
        │ createdAt    │      │ author (FK)  │
        └──────────────┘      └──────────────┘

        ┌──────────────┐
        │    TAGS      │
        ├──────────────┤
        │ _id (PK)     │
        │ name         │
        │ category     │
        └──────────────┘
```

---

### 🔗 Mối Quan Hệ Chi Tiết

| From              | Relationship | To            | Field          | Type              |
| ----------------- | ------------ | ------------- | -------------- | ----------------- |
| **PETS**          | Many-to-One  | USERS         | email (owner)  | Foreign Key       |
| **CONVERSATIONS** | Many-to-Many | USERS         | participants[] | Foreign Key Array |
| **CONVERSATIONS** | Many-to-One  | PETS          | pet            | Foreign Key       |
| **MESSAGES**      | Many-to-One  | CONVERSATIONS | conversation   | Foreign Key       |
| **MESSAGES**      | Many-to-One  | USERS         | sender         | Foreign Key       |
| **QUESTIONS**     | Many-to-One  | USERS         | author         | Foreign Key       |
| **QUESTIONS**     | Many-to-Many | TAGS          | tags[]         | Foreign Key Array |
| **ANSWERS**       | Many-to-One  | QUESTIONS     | question       | Foreign Key       |
| **ANSWERS**       | Many-to-One  | USERS         | author         | Foreign Key       |
| **REPORTS**       | Many-to-One  | PETS          | pet            | Foreign Key       |
| **REPORTS**       | Many-to-One  | USERS         | reported_by    | Foreign Key       |
| **FEEDBACKS**     | Many-to-One  | USERS         | user           | Foreign Key       |
| **CAREGUIDES**    | Many-to-One  | USERS         | author         | Foreign Key       |

---

### 📋 Chi Tiết Từng Collection

#### 1️⃣ USERS

```javascript
{
  _id: ObjectId,
  email: String (Unique),
  password: String (hashed),
  fullName: String,
  avatar_url: String,
  phone: String,
  address: String,
  role: Enum['user', 'admin'],
  status: Enum['active', 'banned'],
  createdAt: Date,
  updatedAt: Date
}
```

#### 2️⃣ PETS

```javascript
{
  _id: ObjectId,
  name: String,
  breed: String,
  species: Enum['Dog', 'Cat'],
  image_url: String,
  email: ObjectId (FK to USERS), // Pet owner
  ownerName: String,
  phone: String,
  province: String,
  age: Enum['Young', 'Mature', 'Senior'],
  neuter: Boolean,
  vaccine: Boolean,
  status: Enum['Available', 'Adopted', 'Pending'],
  waiting_days: Number,
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### 3️⃣ CONVERSATIONS

```javascript
{
  _id: ObjectId,
  participants: [ObjectId], // FK to USERS (2 users)
  pet: ObjectId, // FK to PETS
  messages: [ObjectId], // FK to MESSAGES
  createdAt: Date,
  updatedAt: Date
}
```

#### 4️⃣ MESSAGES

```javascript
{
  _id: ObjectId,
  conversation: ObjectId, // FK to CONVERSATIONS
  sender: ObjectId, // FK to USERS
  content: String,
  createdAt: Date
}
```

#### 5️⃣ QUESTIONS

```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  author: ObjectId, // FK to USERS
  tags: [ObjectId], // FK to TAGS
  status: Enum['approved', 'pending', 'rejected'],
  answers_count: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### 6️⃣ ANSWERS

```javascript
{
  _id: ObjectId,
  question: ObjectId, // FK to QUESTIONS
  author: ObjectId, // FK to USERS
  content: String,
  upvotes: Number,
  status: Enum['approved', 'pending'],
  createdAt: Date,
  updatedAt: Date
}
```

#### 7️⃣ REPORTS

```javascript
{
  _id: ObjectId,
  pet: ObjectId, // FK to PETS
  reported_by: ObjectId, // FK to USERS
  reason: String,
  status: Enum['pending', 'resolved', 'closed'],
  createdAt: Date
}
```

#### 8️⃣ FEEDBACKS

```javascript
{
  _id: ObjectId,
  user: ObjectId, // FK to USERS
  content: String,
  rating: Number (1-5),
  createdAt: Date
}
```

#### 9️⃣ CAREGUIDES

```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  species: String,
  author: ObjectId, // FK to USERS
  createdAt: Date,
  updatedAt: Date
}
```

#### 🔟 TAGS

```javascript
{
  _id: ObjectId,
  name: String,
  category: String,
  createdAt: Date
}
```

---

### 📊 Thống Kê Hiện Tại

| Collection    | Count | PK   | Status |
| ------------- | ----- | ---- | ------ |
| users         | 8     | \_id | ✅     |
| pets          | 140   | \_id | ✅     |
| questions     | ?     | \_id | ✅     |
| answers       | ?     | \_id | ✅     |
| conversations | ?     | \_id | ✅     |
| messages      | ?     | \_id | ✅     |
| reports       | ?     | \_id | ✅     |
| feedbacks     | ?     | \_id | ✅     |
| careguides    | ?     | \_id | ✅     |
| tags          | ?     | \_id | ✅     |

---

### 🎯 Mục Đích Từng Collection

1. **USERS**: Quản lý người dùng (user + admin)
2. **PETS**: Danh sách động vật cần nhận nuôi
3. **CONVERSATIONS**: Cuộc trò chuyện 1-1 giữa 2 user về 1 pet
4. **MESSAGES**: Tin nhắn trong conversations
5. **QUESTIONS**: Q&A cộng đồng (bộ lọc: health, behavior, training, nutrition)
6. **ANSWERS**: Câu trả lời cho questions
7. **REPORTS**: Báo cáo problematic pets hoặc users
8. **FEEDBACKS**: Đánh giá/feedback từ users
9. **CAREGUIDES**: Hướng dẫn chăm sóc động vật
10. **TAGS**: Nhãn phân loại (health, behavior, v.v.)

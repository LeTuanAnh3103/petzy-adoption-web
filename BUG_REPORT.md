# 🐛 BUG REPORT - Petzy Pet Adoption Project

## 📋 SUMMARY

Danh sách tất cả các bugs, issues, và areas for improvement được phát hiện trong project

---

## 🔴 CRITICAL BUGS

### 1. **Hardcoded MongoDB URI in Python Files**

**File:** `backend/ai_services.py`, `backend/services/ai_services.py`
**Problem:**

```python
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://datnmt21it_db_user:V6rK8bHzh1vPYnnS@petadoption.ffesqyl.mongodb.net/")
```

**Issue:** Credentials exposed in source code!
**Fix:** Use environment variables only, no hardcoded defaults

---

### 2. **Duplicate migrate_images.js Files**

**Files:** `backend/migrate_images.js`, `backend/scripts/migrate_images.js`
**Problem:** Both files do same thing, causing confusion and maintenance issues
**Fix:** Keep only one, delete duplicate

---

### 3. **Wrong Import Path in migrate_images.js**

**File:** `backend/migrate_images.js` (line 7)

```javascript
const User = require("./models/User"); // ❌ WRONG PATH
```

**Issue:** Should be `../models/User`
**Fix:**

```javascript
const User = require("../models/User");
```

---

## 🟠 HIGH PRIORITY BUGS

### 4. **Empty CSS Rulesets**

**File:** `frontend/src/App.css`

- Line 1764: `.header__nav a[href="#home"]` - empty
- Line 5968: `.admin-guides .admin-table th:nth-child(5)` - empty

**Fix:** Remove empty rulesets or add CSS properties

---

### 5. **Missing Standard CSS Property**

**File:** `frontend/src/App.css`

- Lines 8700, 8717, 9264, 9279: `-webkit-line-clamp` used without standard `line-clamp`

**Current:**

```css
-webkit-line-clamp: 2;
```

**Fix:**

```css
line-clamp: 2;
-webkit-line-clamp: 2;
```

---

### 6. **Generic Error Logging**

**Files:** Multiple frontend files
**Problem:** `console.error(err)` without message

```javascript
// QuestionDetailPage.jsx lines 48, 70, 94, 117, 132, 149, 176
console.error(err); // ❌ Không rõ error gì
```

**Fix:**

```javascript
console.error("Failed to fetch question details:", err);
```

---

### 7. **No Error Handling in Auth Check**

**File:** `backend/server.js` (line 52-53)

```javascript
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err)); // ❌ Chỉ log, không exit
```

**Fix:**

```javascript
.catch(err => {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
});
```

---

## 🟡 MEDIUM PRIORITY ISSUES

### 8. **Rate Limiting Applied to Wrong Routes**

**File:** `backend/server.js`
**Problem:** `chatLimiter` applied to whole `/api/chat` route, but Socket.IO messages aren't HTTP
**Current:**

```javascript
app.use("/api/chat", chatLimiter, require("./routes/chat"));
```

**Impact:** Rate limiting doesn't work for socket messages
**Fix:** Keep it for HTTP endpoints only (GET conversations, etc.)

---

### 9. **Inconsistent Field Names in Models**

**Example:**

- User model uses `avatarUrl`
- Feedback model expects `avatar_url`

This causes migration scripts to fail (see `migrate_images.js` line 30)

**Fix:** Standardize all field names across models

---

### 10. **No Validation for File Upload Size**

**File:** `backend/middleware/upload.js`
**Issue:** No maximum file size check before Cloudinary upload
**Risk:** Users can upload huge files → slow upload → server timeout

**Fix:** Add multer size limits:

```javascript
const uploadPet = multer({
  storage: cloudinaryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});
```

---

### 11. **Missing Token Validation in chat Route**

**File:** `backend/routes/chat.js`
**Issue:** Not all endpoints check if user is authenticated before accessing
**Risk:** Information disclosure

---

### 12. **No Input Validation for QA Endpoints**

**File:** `backend/routes/qa.js`
**Issue:** `createQuestion`, `answerQuestion` don't validate content length
**Risk:** Users can post empty or extremely long content

---

## 🔵 LOW PRIORITY IMPROVEMENTS

### 13. **Console.log in Production**

**Files:** Multiple files
**Problem:** Too many `console.log()` statements left in code
**Impact:** Clutters server logs

**Files affected:**

- `backend/server.js` (20+ console logs)
- `backend/emailService.js`
- `frontend/` pages

---

### 14. **Unused State in Components**

**File:** `frontend/src/components/CreatePetPost.jsx` (line 127)

```javascript
} finally {
  // no-op
}
```

**Issue:** Empty finally block
**Fix:** Remove if not needed

---

### 15. **Missing Environment Validation**

**File:** `backend/server.js`
**Issue:** No check if `CLOUDINARY_URL` or `CLOUDINARY_*` env vars exist
**Risk:** File upload fails silently with cryptic error

**Fix:**

```javascript
if (!process.env.CLOUDINARY_CLOUD_NAME) {
  console.error("ERROR: Missing Cloudinary credentials");
  process.exit(1);
}
```

---

### 16. **Race Condition in Chat**

**File:** `backend/server.js` (socket.io message handler)
**Issue:** Creating conversation AND checking if exists could be race condition

```javascript
if (!conversation) {
    conversation = new Conversation({...}); // Potential duplicate if 2 requests at once
    await conversation.save();
}
```

**Fix:** Use MongoDB upsert or unique index

---

### 17. **No Duplicate Check for Upvotes**

**File:** `backend/controllers/qaController.js`
**Issue:** User can upvote same answer multiple times
**Risk:** Vote manipulation

**Fix:** Check if user already upvoted before incrementing

---

### 18. **Missing Pagination Validation**

**File:** `backend/controllers/qaController.js` (getReports)

```javascript
const { status = "pending", page = 1, limit = 20 } = req.query;
// ❌ No validation: limit could be 10000
```

**Fix:**

```javascript
const limit = Math.min(Number(req.query.limit) || 20, 100);
```

---

### 19. **AI Service Not Properly Managed**

**File:** `backend/server.js`
**Issue:** Python subprocess could hang or become zombie process
**Risk:** Memory leak, orphaned processes

**Fix:** Better error handling and timeouts

---

### 20. **No Rate Limit for Admin Routes**

**File:** `backend/routes/admin.js`
**Issue:** Admin endpoints have no rate limiting protection
**Risk:** Admin accidentally DDoS their own database

**Fix:** Apply gentle rate limits (100/hour instead of 5/hour)

---

## 📊 ISSUE SUMMARY

| Severity    | Count | Examples                                          |
| ----------- | ----- | ------------------------------------------------- |
| 🔴 Critical | 3     | Exposed credentials, duplicate files, wrong paths |
| 🟠 High     | 4     | Empty CSS, missing properties, generic errors     |
| 🟡 Medium   | 8     | Rate limiting issues, field inconsistencies       |
| 🔵 Low      | 5     | Console logs, unused code, missing validation     |

---

## ✅ RECOMMENDED FIX ORDER

### Priority 1 (Fix ASAP)

- [ ] Remove hardcoded credentials from Python files
- [ ] Fix import path in migrate_images.js
- [ ] Delete duplicate migrate_images.js
- [ ] Add MongoDB connection error handling

### Priority 2 (Fix This Week)

- [ ] Fix empty CSS rulesets
- [ ] Add standard CSS `line-clamp` property
- [ ] Improve error messages in console.error()
- [ ] Add file upload size validation

### Priority 3 (Fix This Sprint)

- [ ] Standardize field names across models
- [ ] Add input validation for QA endpoints
- [ ] Remove unnecessary console.log() statements
- [ ] Add environment variable validation

### Priority 4 (Nice to Have)

- [ ] Fix race condition in chat
- [ ] Add duplicate upvote check
- [ ] Improve pagination validation
- [ ] Better AI service management

---

## 🛠️ FILES NEEDING FIXES

- `backend/ai_services.py` - Remove hardcoded credentials
- `backend/services/ai_services.py` - Remove hardcoded credentials
- `backend/migrate_images.js` - Fix import path, delete duplicate
- `backend/server.js` - Better error handling
- `frontend/src/App.css` - Fix CSS issues
- `backend/routes/qa.js` - Add input validation
- `backend/controllers/qaController.js` - Add duplicate upvote check
- `backend/middleware/upload.js` - Add file size limits

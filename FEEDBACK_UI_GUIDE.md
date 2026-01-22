# 📋 Feedback UI Implementation Guide

## Overview

The feedback submission UI has been successfully integrated into the adoption request system. Users can now leave ratings and reviews for pet owners after their adoption request is approved.

## Features Implemented

### 1. **FeedbackModal Component**

**Location:** `frontend/src/components/FeedbackModal.jsx`

#### Features:

- **5-Star Main Rating** - Required field for overall rating
- **Detailed Criteria Ratings** (optional):
  - 💬 Communication (Giao tiếp)
  - ✅ Responsibility (Trách nhiệm)
  - 🐾 Pet Care (Chăm sóc thú cưng)
- **Comment Section** - Free-text feedback up to 500 characters
- **Form Validation** - Main rating required, shows error message if missing
- **Loading State** - "Đang gửi..." button state while submitting
- **Success Callback** - Refreshes adoption request list after submission

#### Props:

```jsx
<FeedbackModal
  isOpen={boolean}              // Control modal visibility
  onClose={function}            // Close modal handler
  receiverId={string}           // ID of person being rated
  receiverName={string}         // Name to display in modal
  adoptionRequestId={string}    // Reference to adoption request
  petName={string}              // Pet name for context
  onSubmitSuccess={function}    // Called after successful submission
/>
```

### 2. **FeedbackModal Styling**

**Location:** `frontend/src/components/FeedbackModal.css`

#### Design Features:

- **Animated Overlay** - Smooth slide-up animation on open
- **Star Rating Effects** - Hover preview, filled/unfilled states
- **Color Scheme**:
  - Orange gradient header (#f39c12, #e67e22)
  - Accent colors for different sections
  - Red for error messages
  - Green for success states
- **Responsive Design** - Mobile-optimized layout
- **Accessibility** - Focus states, proper button styling

#### Key Classes:

```css
.feedback-modal-overlay    /* Overlay background */
/* Overlay background */
.feedback-modal            /* Modal container */
.feedback-modal-header     /* Header section */
.star-rating              /* Star rating component */
.criteria-section         /* Detailed criteria section */
.form-actions; /* Submit/Cancel buttons */
```

### 3. **MyAdoptionRequests Integration**

**Location:** `frontend/src/pages/MyAdoptionRequests.jsx`

#### Changes Made:

1. **Import FeedbackModal**

```jsx
import FeedbackModal from "../components/FeedbackModal.jsx";
import { Star } from "lucide-react";
```

2. **State Management**

```jsx
const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
const [selectedRequest, setSelectedRequest] = useState(null);
```

3. **Handler Functions**

```jsx
const handleOpenFeedback = (request) => {
  setSelectedRequest(request);
  setFeedbackModalOpen(true);
};

const handleFeedbackSuccess = () => {
  setFeedbackModalOpen(false);
  setSelectedRequest(null);
  fetchRequests(); // Refresh list
};
```

4. **"Leave Feedback" Button**

- Appears only when `status === "owner_approved"`
- Orange gradient color (#f39c12)
- Shows star icon with Vietnamese label
- Located in action section alongside contact button

5. **Modal Rendering**

```jsx
{
  selectedRequest && (
    <FeedbackModal
      isOpen={feedbackModalOpen}
      onClose={() => {
        /* ... */
      }}
      receiverId={selectedRequest.petOwner?._id}
      receiverName={selectedRequest.petOwner?.name}
      adoptionRequestId={selectedRequest._id}
      petName={selectedRequest.pet?.name}
      onSubmitSuccess={handleFeedbackSuccess}
    />
  );
}
```

### 4. **Adoption Requests Styling Updates**

**Location:** `frontend/src/styles/adoptionRequests.css`

#### New Classes:

```css
.btn-feedback {
  /* Orange gradient button */
  /* Flexbox with star icon */
  /* Hover transforms and shadows */
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  transition: all 0.3s;
}

.action-section {
  /* Modified to flex column */
  /* Gap between contact and feedback buttons */
  display: flex;
  flex-direction: column;
  gap: 12px;
}
```

#### Responsive Updates:

- Buttons stack vertically on mobile
- Full width buttons on screens < 768px
- Proper padding and spacing maintained

## User Flow

### Step 1: Submit Adoption Request

- User finds a pet and submits adoption request
- Owner reviews request

### Step 2: Admin & Owner Approval

- Admin approves the request
- Owner approves/rejects the request
- If owner approves → `status = "owner_approved"`

### Step 3: Leave Feedback

- User sees their approved adoption request in "My Adoption Requests" page
- Orange "⭐ Để lại đánh giá" button appears
- Click button → FeedbackModal opens

### Step 4: Submit Feedback

- User rates the pet owner with 5 stars (required)
- User optionally rates: Communication, Responsibility, Pet Care
- User optionally adds comment (max 500 chars)
- Click "✓ Gửi đánh giá" to submit

### Step 5: Update Reliability Score

- Backend calculates updated reliability score for rated person
- Score updates on their ViewUserProfile page
- Success message shown to user

## API Integration

### Endpoint Used

**POST** `/api/adoption-feedback`

#### Request Body:

```json
{
  "receiverId": "user_id",
  "adoptionRequestId": "request_id",
  "rating": 5,
  "comment": "Great pet owner!",
  "criteria": {
    "communication": 5,
    "responsibility": 4,
    "petCare": 5
  }
}
```

#### Response:

```json
{
  "success": true,
  "msg": "Feedback submitted successfully",
  "data": {
    "_id": "feedback_id",
    "receiverId": "user_id",
    "adoptionRequestId": "request_id",
    "rating": 5,
    "criteria": {
      /* ... */
    },
    "comment": "Great pet owner!",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

## Backend Components

### AdoptionFeedback Model

**Location:** `backend/models/AdoptionFeedback.js`

Fields:

- `adopterId` - Person leaving feedback
- `receiverId` - Person being rated
- `adoptionRequestId` - Reference to adoption request
- `petId` - Reference to pet
- `rating` - 1-5 scale
- `criteria` - Communication, Responsibility, PetCare ratings
- `comment` - User feedback text
- `createdAt` - Timestamp

### Adoption Feedback Controller

**Location:** `backend/controllers/adoptionFeedbackController.js`

Functions:

- `createFeedback()` - Submit feedback and auto-calculate reliability score
- `getUserFeedbacks()` - Get feedback list for a user
- `getUserFeedbackStats()` - Get statistics (avg rating, total count)
- `checkIfFeedbackExists()` - Check if already rated

### Adoption Feedback Routes

**Location:** `backend/routes/adoptionFeedback.js`

Endpoints:

- `POST /api/adoption-feedback` - Submit feedback
- `GET /api/adoption-feedback/:userId` - Get user's feedbacks
- `GET /api/adoption-feedback/stats/:userId` - Get user stats
- `GET /api/adoption-feedback/check/:userId` - Check if rated

## Reliability Score System

### Score Calculation

```
Reliability Score = (Sum of all ratings) / (Total feedback count)
Range: 1-5 stars
```

### User Profile Display

- **ViewUserProfile.jsx** shows reliability score with gradient:

  - 1-2 stars: Red (#e74c3c)
  - 2-3 stars: Orange (#f39c12)
  - 3-4 stars: Yellow (#f1c40f)
  - 4-5 stars: Green (#27ae60)

- **Feedback List** shows all received ratings
- **Success Count** displays completed adoptions

## Testing Workflow

### Test Case 1: Submit Feedback

1. Login as User A
2. Go to "My Adoption Requests"
3. Find approved request
4. Click "Để lại đánh giá"
5. Fill in ratings and comment
6. Click "Gửi đánh giá"
7. Verify success message
8. Refresh page → Button should be gone (already rated)

### Test Case 2: Check Reliability Score

1. Go to pet owner's profile (User B)
2. Verify reliability score updated
3. Check feedback appears in list

### Test Case 3: Error Handling

1. Try to submit without main rating
2. Verify error message: "Vui lòng chọn đánh giá chung"
3. Select rating
4. Error should clear

### Test Case 4: Form Validation

1. Leave comment empty (should work - optional)
2. Leave criteria empty (should work - optional)
3. Try to submit with rating only
4. Should succeed

## Files Modified/Created

### Created:

- `frontend/src/components/FeedbackModal.jsx` - 218 lines
- `frontend/src/components/FeedbackModal.css` - 305 lines

### Modified:

- `frontend/src/pages/MyAdoptionRequests.jsx` - Added modal integration
- `frontend/src/styles/adoptionRequests.css` - Added feedback button styles

### Existing (Previously Created):

- `backend/models/AdoptionFeedback.js`
- `backend/controllers/adoptionFeedbackController.js`
- `backend/routes/adoptionFeedback.js`

## Internationalization

All UI text is in Vietnamese:

- Modal header: "🌟 Đánh giá [Name]"
- Buttons: "Để lại đánh giá", "Gửi đánh giá", "Hủy"
- Labels: "Đánh giá chung", "Giao tiếp", "Trách nhiệm", "Chăm sóc thú cưng"
- Validation: "Vui lòng chọn đánh giá chung"
- Loading: "Đang gửi..."
- Success: "Cảm ơn bạn đã đánh giá!"

## Docker Deployment

All changes deployed with:

```bash
docker-compose up --build -d
```

Current Status:

- ✅ MongoDB 6 (Running on port 27017)
- ✅ Backend (Running on port 3000)
- ✅ Frontend (Running on port 5173)

## Next Steps (Optional Enhancements)

1. **Feedback Notifications** - Notify receiver when feedback received
2. **Edit Feedback** - Allow users to edit their feedback
3. **Feedback Dashboard** - Admin panel to view all feedback
4. **Response System** - Allow receivers to respond to feedback
5. **Analytics** - Track feedback trends over time

## Troubleshooting

### Issue: Modal doesn't open

- Check if adoption request status is "owner_approved"
- Verify FeedbackModal import in MyAdoptionRequests

### Issue: Feedback not submitting

- Check browser console for API errors
- Verify token is in localStorage
- Check backend server is running (port 3000)
- Verify adoption-feedback route is enabled in backend

### Issue: Styling looks broken

- Clear browser cache (Ctrl+Shift+Delete)
- Verify FeedbackModal.css is imported
- Check CSS file path is correct

### Issue: Reliability score not updating

- Verify calculateReliabilityScore() is called in backend
- Check User model has reliability score fields
- Verify feedback submission API returns success

---

**Status:** ✅ COMPLETE - Feedback UI fully implemented and integrated
**Date:** 2024
**Version:** 1.0

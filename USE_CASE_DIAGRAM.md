# Pet Adoption Platform - Use Case Diagram (UML)

## Format cho Draw.io (PlantUML)

```plantuml
@startuml Pet_Adoption_Platform

!define RECTANGLE_BG #E8F4F8
!define USECASE_BG #FFFFFF
!define ACTOR_BG #FFE8D6

skinparam rectangle {
    backgroundColor RECTANGLE_BG
    borderColor #0066CC
    borderThickness 2
}

skinparam usecase {
    backgroundColor USECASE_BG
    borderColor #0066CC
}

skinparam actor {
    backgroundColor ACTOR_BG
    borderColor #FF6600
    borderThickness 2
}

top to bottom direction

actor Guest #FFE8D6
actor User #FFE8D6
actor Admin #FFE8D6

package "🔐 Authentication" {
    (Register)
    (Login)
    (Email Verification)
}

package "🐾 Pet Management" {
    (View Pets)
    (Search Pets)
    (Create Post)
    (Browse Guides)
}

package "💬 Community" {
    (Ask Question)
    (Answer Question)
    (Reply)
    (Report)
}

package "⚙️ Admin" {
    (Dashboard)
    (Approve Posts)
    (Moderate Q&A)
    (Content Check)
}

Guest --> (View Pets)
Guest --> (Search Pets)
Guest --> (Browse Guides)
Guest --> (Register)
Guest --> (Login)

User --> (Register)
User --> (Login)
User --> (Email Verification)
User --> (View Pets)
User --> (Search Pets)
User --> (Create Post)
User --> (Ask Question)
User --> (Answer Question)
User --> (Reply)
User --> (Report)

Admin --> (Dashboard)
Admin --> (Approve Posts)
Admin --> (Moderate Q&A)
Admin --> (Content Check)

(Create Post) ..> (Content Check) : trigger
(Ask Question) ..> (Content Check) : trigger
(Answer Question) ..> (Content Check) : trigger
(Reply) ..> (Content Check) : trigger

@enduml
```

## Cách sử dụng trên Draw.io:

## Use Case Descriptions

### Guest (Unregistered Users)

- **View Pet Listings** - Browse available pets for adoption
- **Search & Filter Pets** - Filter by breed, age, location, etc.
- **Browse Pet Breeds** - View detailed breed information
- **View Pet Care Guides** - Read care guides for different pets
- **User Registration** - Create new account with email verification
- **User Login** - Authenticate and access user features

### User (Registered & Verified)

- **Email Verification** - Verify email address with 6-digit code
- **Persistent Login** - Remember login for 30 days
- **Manage User Profile** - Update profile information
- **Create Pet Post** - Submit pet for adoption with AI validation
- **Edit/Delete Posts** - Modify or remove own posts
- **Ask Questions** - Post questions in Q&A section with moderation
- **Answer Questions** - Provide answers to other users' questions
- **Reply to Comments** - Add replies to answers (supports nested replies)
- **Upvote Answers** - Vote helpful answers
- **Report Content** - Report inappropriate answers with custom reason
- **Live Chat** - Real-time messaging with other users
- **Make Donations** - Support the platform with donations
- **Leave Feedback** - Provide platform feedback
- **View Pet Details** - See detailed pet information with matching quiz

### Admin (Platform Administrators)

- **View Admin Dashboard** - Access admin analytics and stats
- **Approve Pet Posts** - Review and approve user pet submissions
- **Moderate Q&A Content** - Review pending questions and answers
- **Review User Reports** - Process user-submitted content reports
- **Mark Content as Violation** - Flag inappropriate content
- **Manage Users** - Handle user accounts and permissions
- **Manage Care Guides** - Create and update pet care guides

### System (Automated Processes)

- **Content Moderation AI** - Detect toxic/inappropriate language
- **AI Pet Detection** - Identify pet types from images
- **Daily Update Waiting Days** - Increment waiting days for adoption
- **Send Notifications** - Email notifications to users and admins
- **Generate Reports** - Create admin notification reports

## Key Features

1. **Authentication & Authorization**

   - Guest registration with email verification
   - 30-day persistent login with "Remember Me"
   - Role-based access (Guest, User, Admin)

2. **Content Management**

   - Pet adoption listings with AI validation
   - Q&A system with moderation and reporting
   - Nested reply system with edit/delete functionality
   - Pet care guides library

3. **Moderation & Safety**

   - AI content moderation for toxic comments
   - User reporting system with dropdown menu
   - Admin violation marking and management
   - Email-based access control

4. **Communication**

   - Real-time chat messaging
   - Comments and replies system
   - Donation and feedback collection
   - Admin notifications

5. **AI/ML Features**
   - Toxic comment detection (SVM model - 88.82% accuracy)
   - Pet type recognition from images
   - Content classification and blocking

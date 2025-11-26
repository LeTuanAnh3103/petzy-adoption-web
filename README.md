# 🐾 Petzy - Pet Adoption Platform

A comprehensive web application for pet adoption, built with the MERN stack and AI-powered features.

![Petzy Logo](frontend/src/assets/paw.png)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [AI Services](#ai-services)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### User Features

- 🏠 **Browse Pets**: View available pets for adoption with detailed profiles
- 🔍 **Advanced Filtering**: Filter by species, breed, age, sex, and more
- 💬 **Real-time Chat**: Direct messaging with pet owners via Socket.IO
- 🌐 **Multi-language Support**: Vietnamese and English translations
- 🎯 **AI-Powered Matching**: Get personalized pet recommendations
- 📝 **Pet Surrender**: Submit pets for adoption with AI content moderation
- 🖼️ **Cloud Storage**: Images stored on Cloudinary for fast loading
- 📱 **Responsive Design**: Mobile-friendly interface

### Admin Features

- 📊 **Dashboard**: Overview of pets, users, and adoption statistics
- ✅ **Pet Approval**: Review and approve/reject pet submissions
- 👥 **User Management**: Manage user accounts and roles
- 🔐 **Role-based Access**: Admin-only routes and features
- 📈 **Analytics**: Track adoption rates and platform activity

### AI Features

- 🤖 **Content Moderation**: Automatic detection of inappropriate content
- 💡 **Smart Recommendations**: ML-based pet matching system
- 🛡️ **Toxic Comment Detection**: Protect users from harmful content
- 📊 **Similarity Scoring**: Find similar pets based on characteristics

## 🛠️ Tech Stack

### Frontend

- **React 19.1.1** - UI library
- **Vite 7.1.7** - Build tool
- **React Router DOM 7.9.4** - Navigation
- **Socket.IO Client** - Real-time communication
- **i18next** - Internationalization
- **Axios** - HTTP client
- **Framer Motion** - Animations

### Backend

- **Node.js** - Runtime environment
- **Express 5.1.0** - Web framework
- **MongoDB** - Database
- **Mongoose 8.19.1** - ODM
- **Socket.IO** - WebSocket server
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Passport.js** - OAuth (Google, Facebook)
- **Cloudinary** - Image storage
- **Multer** - File upload

### AI Services

- **Python 3.12** - AI runtime
- **Flask** - API server
- **scikit-learn** - Machine learning
- **pandas** - Data processing
- **MongoDB** - Data storage
- **TF-IDF Vectorization** - Text analysis
- **Cosine Similarity** - Recommendation engine

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local or Atlas)
- **Python 3.12** (for AI services)
- **Git**

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/nguyenmanhtruongdat/petzy-adoption-web.git
cd petzy-adoption-web
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Install AI Service Dependencies

```bash
cd ../backend
pip install -r requirements.txt
```

Or install manually:

```bash
pip install flask flask-cors pymongo python-dotenv pandas scikit-learn
```

## 🔐 Environment Variables

### Backend (.env)

Create a `.env` file in the `backend` directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/petzy

# JWT
JWT_SECRET=your_jwt_secret_key_here

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# OAuth (Optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret

# Email (Optional - for password reset)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
```

### AI Services (.env)

The AI service uses the same MongoDB connection:

```env
MONGO_URI=mongodb://localhost:27017/petzy
```

## 🏃 Running the Application

### 1. Start MongoDB

Make sure MongoDB is running on your system.

### 2. Start Backend Server

```bash
cd backend
npm start
```

Server will run on `http://localhost:5000`

### 3. Start AI Service

```bash
cd backend
python ai_services.py
```

AI service will run on `http://localhost:5001`

### 4. Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📁 Project Structure

```
petzy-adoption-web/
├── backend/
│   ├── config/           # Configuration files
│   │   ├── cloudinary.js
│   │   ├── db.js
│   │   └── passport.js
│   ├── controllers/      # Route controllers
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── petController.js
│   │   └── feedbackController.js
│   ├── middleware/       # Custom middleware
│   │   ├── auth.js
│   │   ├── adminAuth.js
│   │   └── upload.js
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Pet.js
│   │   ├── Conversation.js
│   │   ├── Message.js
│   │   └── Feedback.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── pets.js
│   │   ├── admin.js
│   │   ├── chat.js
│   │   └── feedback.js
│   ├── jobs/             # Scheduled tasks
│   │   └── updateWaitingDays.js
│   ├── ai_services.py    # AI/ML services
│   ├── migrate_images.js # Image migration script
│   └── server.js         # Entry point
├── frontend/
│   ├── public/
│   │   └── locales/      # i18n translations
│   │       ├── en/
│   │       └── vi/
│   ├── src/
│   │   ├── assets/       # Images and static files
│   │   ├── components/   # React components
│   │   │   ├── Header.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── PetCard.jsx
│   │   │   ├── PetDetailPage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   ├── InboxPage.jsx
│   │   │   └── ...
│   │   ├── context/      # React Context
│   │   │   ├── AuthContext.jsx
│   │   │   └── SocketContext.jsx
│   │   ├── hooks/        # Custom hooks
│   │   │   └── useSocket.js
│   │   ├── pages/        # Page components
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── ...
│   │   ├── App.jsx       # Main component
│   │   ├── App.css       # Global styles
│   │   ├── main.jsx      # Entry point
│   │   └── i18n.js       # i18n configuration
│   └── vite.config.js    # Vite configuration
└── README.md
```

## 📡 API Documentation

### Authentication

```
POST   /api/auth/register           # Register new user
POST   /api/auth/login              # Login user
GET    /api/auth/me                 # Get current user
PUT    /api/auth/me                 # Update profile & avatar
POST   /api/auth/forgot-password    # Request password reset
POST   /api/auth/reset-password/:token  # Reset password
GET    /api/auth/google             # Google OAuth
GET    /api/auth/google/callback    # Google OAuth callback
```

### Pets

```
GET    /api/pets                    # Get all pets (public)
GET    /api/pets/:id                # Get pet by ID (with recommendations)
POST   /api/pets                    # Create pet post (auth required)
```

### Admin

```
GET    /api/admin/stats             # Dashboard statistics
GET    /api/admin/all-pets          # Get all pets
GET    /api/admin/pending-pets      # Get pending pets
PUT    /api/admin/approve/:petId    # Approve pet
PUT    /api/admin/reject/:petId     # Reject pet
PUT    /api/admin/pets/:id          # Update pet
DELETE /api/admin/pets/:id          # Delete pet
GET    /api/admin/users             # Get all users
PUT    /api/admin/users/:id/role    # Update user role
PUT    /api/admin/users/:id/ban     # Ban/Unban user
DELETE /api/admin/users/:id         # Delete user
```

### Chat

```
GET    /api/chat/conversations              # Get user conversations
GET    /api/chat/conversations/:id          # Get conversation by ID
GET    /api/chat/conversations/:id/messages # Get messages
GET    /api/chat/unread-count              # Get unread count
```

### Socket.IO Events

```javascript
// Client -> Server
socket.emit('join', userId)
socket.emit('send_message', { senderId, recipientId, content, petId, conversationId })
socket.emit('mark_read', { conversationId, userId })

// Server -> Client
socket.on('receive_message', (message) => { ... })
socket.on('unread_count', (count) => { ... })
```

## 🤖 AI Services

### Content Moderation

```
POST /moderate
Body: { text: "content to check" }
Response: { is_toxic: boolean, score: number }
```

### Pet Recommendations

```
POST /recommend
Body: { pet_id: "123..." }
Response: { pet_id: "123...", recommendations: [...] }
```

### Refresh Model

```
GET /refresh
Response: { message: "Refreshed" }
```

### Features

- **Blacklist/Whitelist**: Pre-defined toxic and safe keywords
- **TF-IDF Vectorization**: Text feature extraction
- **Cosine Similarity**: Find similar pets based on description, breed, age, etc.
- **Real-time Training**: Auto-refresh when new pets are approved

## 🎨 Design Features

- **Header Animation**: Transparent header that solidifies on scroll
- **Messenger-style Chat**: Full-screen chat interface with sidebar
- **Responsive Design**: Mobile-first approach
- **Smooth Transitions**: Framer Motion animations
- **Multi-language UI**: Seamless language switching

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Input validation and sanitization
- AI-powered content moderation
- Protected routes and middleware
- Secure file upload with Cloudinary

## 🌐 Deployment

### Backend (Node.js)

Deploy to platforms like:

- Heroku
- Railway
- Render
- DigitalOcean

### Frontend (React + Vite)

Deploy to:

- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages

### AI Service (Python + Flask)

Deploy to:

- Railway
- Render
- Heroku
- PythonAnywhere

### Database

- MongoDB Atlas (recommended)
- Self-hosted MongoDB

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Nguyen Manh Truong Dat** - _Initial work_ - [nguyenmanhtruongdat](https://github.com/nguyenmanhtruongdat)

## 🙏 Acknowledgments

- Inspiration from animal rescue organizations
- React and Node.js communities
- Contributors and testers

## 📧 Contact

For questions or support, please reach out:

- Email: datgsk1@gmail.com
- GitHub: [@nguyenmanhtruongdat](https://github.com/nguyenmanhtruongdat)

---

**Made with ❤️ for animals in need**

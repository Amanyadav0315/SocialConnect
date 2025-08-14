# SocialConnect Pro - Full-Stack Social Media Platform

A modern, feature-rich social networking application built with Node.js, Express.js, and vanilla JavaScript. This project demonstrates full-stack development capabilities with user authentication, real-time messaging, post management, and responsive UI design.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure JWT-based login and registration system
- **Post Management**: Create, view, and interact with posts (like/dislike)
- **Real-time Messaging**: Direct messaging between users
- **User Profiles**: Customizable profiles with image uploads
- **Responsive Design**: Modern, mobile-friendly interface

### Technical Features
- **RESTful API**: Well-structured backend endpoints
- **Database Integration**: SQLite database with proper schema
- **File Uploads**: Image upload support for profiles and posts
- **Security**: Password hashing with bcrypt, CORS protection
- **Modern UI**: Gradient designs, card layouts, and interactive elements

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **SQLite** - Lightweight database
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **multer** - File upload handling
- **cors** - Cross-origin resource sharing

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with gradients and animations
- **Vanilla JavaScript** - Client-side functionality
- **Responsive Design** - Mobile-first approach

## 📁 Project Structure

```
social-app/
├── client/                 # Frontend application
│   ├── CSS/               # Stylesheets
│   ├── javascript/        # Client-side JavaScript
│   ├── images/            # Static images
│   └── *.html            # HTML pages
├── server/                # Backend application
│   ├── src/              # Source code
│   │   └── index.js      # Main server file
│   ├── uploads/          # File upload directory
│   └── package.json      # Dependencies
└── README.md             # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Backend Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the server directory:
   ```env
   PORT=4000
   JWT_SECRET=your_jwt_secret_here
   ```

4. Start the server:
   ```bash
   npm start
   ```

The backend will run on `http://localhost:4000`

### Frontend Setup
1. Open the `client/index.html` file in your web browser
2. Or serve the client directory using a local server

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### User Profiles
- `GET /api/profile/me` - Get current user profile
- `PUT /api/profile/me` - Update user profile
- `POST /api/profile/image` - Upload profile image

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `POST /api/posts/:id/reaction` - Like/dislike post

### Messaging
- `GET /api/messages/:recipientId` - Get messages with user
- `POST /api/messages/:recipientId` - Send message to user

## 💻 Usage

### Getting Started
1. Start the backend server
2. Open the application in your browser
3. Register a new account or login
4. Start creating posts and connecting with other users

### Key Features
- **Dashboard**: View and create posts, see activity feed
- **Profile**: Customize your profile information and avatar
- **Messages**: Send and receive direct messages
- **Society**: Explore community features and connections

## 🎨 UI/UX Features

- **Modern Design**: Clean, card-based layout with gradients
- **Responsive**: Works seamlessly on desktop and mobile devices
- **Interactive Elements**: Hover effects, smooth transitions
- **User-Friendly**: Intuitive navigation and clear visual hierarchy

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation and sanitization
- Secure file upload handling

## 🚧 Development

### Running in Development Mode
```bash
cd server
npm start
```

### Database
The application uses SQLite for data storage. The database file is automatically created when you first run the application.

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🤝 Contributing

This is a personal project demonstrating full-stack development skills. Feel free to fork and modify for your own learning purposes.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Aman Yadav** - Full-Stack Developer

## 🔗 Project Links

- **GitHub Repository**: [Social Network Prototype](https://github.com/Amanyadav0315/Social_Network_Prototype)
- **Live Demo**: [Coming Soon]

---

**Note**: This project is designed for educational and portfolio purposes, showcasing modern web development practices and full-stack application architecture.

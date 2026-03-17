# Projfolio - Project Showcase Platform

A full-stack MERN (MongoDB, Express, React, Node.js) social media platform exclusively for showcasing projects. Users can upload projects, interact with others' work, contribute, and collaborate.

## Features

### User Management
- User registration and authentication (JWT)
- User profiles with customizable information
- Follow/unfollow other users
- Privacy settings for projects

### Project Showcase
- Upload projects with details (title, description, tech stack, tags)
- Live website preview in iframe
- GitHub repository integration
- Project types: website, mobile, desktop, library, API, other
- Public/private project visibility

### Social Features
- Like and share projects
- Comment on projects with nested replies
- Follow users to see their projects in feed
- Real-time notifications for interactions
- Search and discover projects by keywords, tech stack, or tags

### Contributions
- Request to contribute to projects
- Specify contribution types (code, design, testing, documentation, ideas)
- GitHub PR integration
- Contribution status management (pending, accepted, rejected)

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **React Icons** - Icon library
- **date-fns** - Date formatting
- **React Toastify** - Notifications

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/projfolio
JWT_SECRET=your_jwt_secret_key
PORT=5000
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Start backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile (protected)
- `POST /api/users/:id/follow` - Follow user (protected)
- `POST /api/users/:id/unfollow` - Unfollow user (protected)
- `GET /api/users/:id/followers` - Get user followers
- `GET /api/users/:id/following` - Get users being followed
- `PUT /api/users/:id/settings` - Update user settings (protected)

### Projects
- `POST /api/projects` - Create project (protected)
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project (protected)
- `DELETE /api/projects/:id` - Delete project (protected)
- `GET /api/projects/user/:userId` - Get user's projects
- `GET /api/projects/feed` - Get feed (protected)
- `GET /api/projects/search` - Search projects
- `POST /api/projects/:id/like` - Like/unlike project (protected)
- `POST /api/projects/:id/share` - Share project (protected)

### Comments
- `POST /api/projects/:projectId/comments` - Add comment (protected)
- `GET /api/projects/:projectId/comments` - Get comments
- `PUT /api/projects/comments/:id` - Update comment (protected)
- `DELETE /api/projects/comments/:id` - Delete comment (protected)

### Contributions
- `POST /api/projects/:projectId/contributions` - Request contribution (protected)
- `GET /api/projects/:projectId/contributions` - Get contributions
- `PUT /api/projects/contributions/:id/status` - Update contribution status (protected)

### Notifications
- `GET /api/notifications` - Get notifications (protected)
- `GET /api/notifications/unread/count` - Get unread count (protected)
- `PUT /api/notifications/:id/read` - Mark as read (protected)
- `DELETE /api/notifications/:id` - Delete notification (protected)

## Usage

1. **Sign Up**: Create a new account with username, email, and password
2. **Login**: Access your account
3. **Upload Project**: Share your projects with details, tech stack, and links
4. **Explore**: Discover projects from other developers
5. **Interact**: Like, comment, and share projects
6. **Follow**: Follow users to see their projects in your feed
7. **Contribute**: Request to contribute to projects you're interested in
8. **Profile**: Manage your profile and view your projects

## Project Structure

```
projfolio/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded files
│   └── server.js        # Entry point
└── frontend/
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── context/     # React context
    │   ├── pages/       # Page components
    │   ├── services/    # API services
    │   ├── App.jsx      # Main app component
    │   └── main.jsx     # Entry point
    └── public/          # Static assets
```

## Features in Detail

### Live Project Preview
- Website projects can be displayed in an interactive iframe
- Sandboxed for security
- Fullscreen toggle option
- Fallback for sites that block iframes

### GitHub Integration
- Link GitHub repositories to projects
- Display repository information
- Track contributions via GitHub PRs

### Notification System
- Real-time notifications for:
  - New comments on your projects
  - Likes on your projects
  - New followers
  - Contribution requests
  - Contribution status updates

### Search & Discovery
- Full-text search across project titles and descriptions
- Filter by tech stack
- Filter by tags
- Filter by project type
- Sort by popularity (views, likes)

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Protected routes on both frontend and backend
- Input validation and sanitization
- CORS configuration
- Sandboxed iframes for live previews

## Future Enhancements

- File upload for project media (images/videos)
- Real-time chat for collaboration
- Project analytics dashboard
- GitHub OAuth integration
- Email notifications
- Advanced search filters
- Project categories
- Trending projects algorithm
- User badges and achievements

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please open an issue on the GitHub repository.

---

Built with ❤️ using the MERN stack

# Real-Time Collaborative Whiteboard

A production-ready real-time collaborative whiteboard application built with React, FastAPI, PostgreSQL, and Redis. Multiple users can draw simultaneously with live cursor tracking, presence indicators, and role-based permissions.

## 🎯 Features

### Core Functionality
- **Real-Time Collaboration**: Multiple users draw simultaneously with WebSocket synchronization
- **Drawing Tools**: Brush, eraser, shapes (rectangle, circle, triangle, line), text, sticky notes
- **Live Cursors**: See other users' cursors in real-time with color-coded indicators
- **Presence Tracking**: Know who's online with a live user list panel

### Authentication & Permissions
- **JWT Authentication**: Secure login/register system
- **Room Management**: Create and join collaborative rooms
- **Role-Based Access**: Owner/Editor/Viewer permissions (viewers cannot edit)

### Productivity Features
- **Undo/Redo**: 50-state history with keyboard shortcuts (Ctrl+Z, Ctrl+Y)
- **Export**: Download whiteboard as PNG image
- **Auto-Save**: Strokes automatically persisted to database

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- WebSocket for real-time communication
- Context API for state management
- Lucide React for icons

**Backend:**
- FastAPI (Python 3.10+)
- PostgreSQL (database)
- Redis (caching & presence tracking)
- SQLAlchemy (ORM)
- Alembic (migrations)
- JWT authentication

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- PostgreSQL
- Redis

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
copy .env.example .env
# Edit .env with your database and Redis credentials

# Run database migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload
```

Backend runs on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🚀 Usage

1. **Register/Login**: Create an account or login
2. **Create Room**: Click "Create Room" on dashboard
3. **Share Room ID**: Share the room ID with collaborators
4. **Start Drawing**: Use toolbar to select tools and colors
5. **Collaborate**: See live cursors and presence of other users

### Keyboard Shortcuts
- `Ctrl+Z`: Undo
- `Ctrl+Y` or `Ctrl+Shift+Z`: Redo

## 📁 Project Structure

```
Real-Time Collaborative Whiteboard/
├── backend/
│   ├── app/
│   │   ├── routers/         # API endpoints
│   │   ├── models.py         # Database models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── auth.py          # JWT authentication
│   │   ├── database.py      # DB configuration
│   │   ├── redis_client.py  # Redis client
│   │   └── websocket_manager.py
│   ├── alembic/             # Database migrations
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── context/         # Context providers
│   │   ├── services/        # API & WebSocket services
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔒 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql+asyncpg://user:password@localhost/whiteboard_db
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key-here
```

### Frontend
No environment variables required for development.

## 🎨 Features Showcase

- **Authentication**: JWT-based secure login system
- **Real-Time Sync**: WebSocket-based instant updates
- **Presence Awareness**: See who's online with avatars
- **Permission System**: Owners/Editors can draw, Viewers cannot
- **History Management**: Undo/Redo with canvas snapshots
- **Export Capability**: Download as PNG

## 🤝 Contributing

This is a student project for B.Tech final year. Suggestions and improvements are welcome!

## 📝 License

MIT License - feel free to use for learning purposes

## 👨‍💻 Author

B.Tech Computer Science Student

## 🙏 Acknowledgments

- FastAPI documentation
- React documentation
- WebSocket protocol specifications

# TaskBoard: Collaborative Kanban for Teams

**TaskBoard** is a lightweight, real-time collaborative task management platform designed for small teams. It enables effortless project organization through intuitive workspaces, boards, and Kanban workflows.

## Features

- **Multi-Tenant Workspaces**: Create teams, invite members via code/link, and manage role-based access.
- **Kanban Boards**: Visualize work with "Assigned", "In Progress", and "Completed" columns.
- **Rich Task Management**: Create cards with priority levels, due dates, and assignees.
- **Drag-and-Drop**: Smooth, intuitive reordering of tasks using `@dnd-kit`.
- **Member Collaboration**: Assign tasks to specific teammates and track workload.
- **Secure Authentication**: Robust JWT-based auth with password hashing and protected API routes.
- **Dark/Light Mode**: User preference persistence for comfortable viewing.
- **Responsive Design**: Mobile-friendly UI built with React and CSS variables.

## Tech Stack

- **Frontend**: React 19 (Vite), React Router v7, Axios, @dnd-kit, Lucide Icons
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, Bcrypt
- **Deployment**: Vercel (Full-stack) or Vercel (Front) + Render (Back)

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB Atlas account ([free tier](https://cloud.mongodb.com))

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/taskboard.git
   cd taskboard
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Configure environment variables**

   Server (`server/.env`):
   ```env
   PORT=5001
   NODE_ENV=development
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   CLIENT_URL=http://localhost:5173
   ```

   Client (`client/.env`):
   ```env
   VITE_API_URL=http://localhost:5001
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```
   This starts both the backend (port 5001) and frontend (port 5173) concurrently.

5. **Open the app**
   Navigate to [http://localhost:5173](http://localhost:5173)

## Deployment

### Deploy to Vercel (Recommended)

TaskBoard is configured for one-click Vercel deployment with both frontend and API as serverless functions.

#### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Configure environment variables in Vercel dashboard:
   - `MONGO_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - A secure random string (generate with `openssl rand -base64 32`)
   - `NODE_ENV` - Set to `production`
4. Deploy!

#### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (follow prompts)
vercel

# Deploy to production
vercel --prod
```

#### Environment Variables for Vercel

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing |
| `NODE_ENV` | Yes | Set to `production` |
| `CLIENT_URL` | No | Auto-detected on Vercel |

### Alternative: Separate Deployment

If you prefer to deploy frontend and backend separately:

#### Frontend (Vercel)
```bash
cd client
vercel
```

#### Backend (Render/Railway)

1. Create a new Web Service on [Render](https://render.com) or [Railway](https://railway.app)
2. Connect your repository
3. Set build command: `cd server && npm install`
4. Set start command: `cd server && npm start`
5. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `NODE_ENV=production`
   - `CLIENT_URL=https://your-frontend.vercel.app`

6. Update client's `VITE_API_URL` to point to your backend URL

## Project Structure

```
taskboard/
├── api/                    # Vercel serverless API entry point
│   └── index.js
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # Axios instance
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React Context providers
│   │   ├── pages/         # Page components
│   │   └── styles/        # CSS design tokens
│   └── ...
├── server/                 # Express backend
│   └── src/
│       ├── config/        # Database configuration
│       ├── controllers/   # Route handlers
│       ├── middleware/    # Auth & error middleware
│       ├── models/        # Mongoose schemas
│       ├── routes/        # API routes
│       └── utils/         # Helper functions
├── vercel.json            # Vercel configuration
└── package.json           # Root package.json
```

## API Documentation

See [API.md](./API.md) for detailed API documentation.

## Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License.

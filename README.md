# Y Social

Ephemeral microblogging platform where every post has a 24-hour expiration date.

Y Social is a real-time social networking application featuring personalized feeds, image-sharing, and direct messaging. The platform enforces a 24-hour content policy where posts and feed entries are automatically purged to encourage "in-the-moment" interactions.

## Why it exists

Traditional social media creates a permanent record of every thought, leading to digital clutter and self-censorship. Y Social solves this by introducing digital decay:

- **Ephemeral Content**: All posts expire and are deleted after 24 hours via automated cleanup jobs.
- **Real-time Connection**: Live messaging and notifications prioritize active engagement over archival browsing.
- **Safety**: Cloudinary and Amazon Rekognition check new image uploads before they are made public.

## Installation

The project is structured for deployment on [Zoho Catalyst](https://catalyst.zoho.com/), but can be run locally.

### Prerequisites

- Node.js v24+
- MongoDB instance
- Redis instance (for BullMQ feed distribution)
- Cloudinary account (for image hosting)

### 1. Clone the repository

```bash
git clone <repository-url>
cd y-social
```

### 2. Backend Setup

```bash
cd appsail-nodejs
npm install
# Build TypeScript
npm run build
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

## Usage

### Local Development

To run the backend and frontend concurrently with hot-reloading:

**Start Backend (Port 9000):**

```bash
cd appsail-nodejs
npm run dev
```

**Start Frontend (Port 5173):**

```bash
cd client
npm run dev
```

The Vite dev server is pre-configured to proxy `/api` requests to the local backend.

## Configuration

Create a `.env` file in the `appsail-nodejs` directory with the following variables:

| Variable                | Description                                                         |
| :---------------------- | :------------------------------------------------------------------ |
| `MONGO_URI`             | MongoDB connection string                                           |
| `JWT_SECRET`            | Secret key for signing access tokens                                |
| `REDIS_URL`             | Redis connection string for BullMQ                                  |
| `FRONTEND_ORIGIN`       | Allowed origin for CORS and WebSocket (e.g., http://localhost:5173) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name                                             |
| `CLOUDINARY_API_KEY`    | Cloudinary API Key                                                  |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret                                               |

## Project Structure

- `appsail-nodejs/`: Express server with TypeScript. Handles Auth, Feed logic, and WebSockets.
- `client/`: React SPA built with Vite and Tailwind CSS 4.0.
- `functions/ysocial_function/`: Catalyst Background Function (Cron) that purges expired posts every hour.
- `catalyst.json`: Catalyst project configuration for AppSail, Slate, and Functions.

## Features

- **Personalized Feed**: Content is distributed to followers via a background queue for high performance.
- **Image Moderation**: Automatic AI-based flagging of inappropriate content during upload.
- **Real-time Messaging**: Direct messages with read receipts and online status via WebSockets.
- **Responsive UI**: Custom "Glass Panel" design system that works seamlessly on mobile and desktop.
- **Notification System**: In-app alerts for follows, likes, and replies.
- **Authentication**: (email verification pending)

## How to contribute

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

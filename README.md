# Crowd Management System

A comprehensive web application for monitoring live crowd occupancy, understanding visitor behavior, and managing safety and comfort in public venues.

## Features

- **Secure Authentication**: Login system with token-based authentication
- **Live Dashboard**: Real-time occupancy, footfall, and dwell time metrics
- **Time-Series Visualizations**: Occupancy and demographics trends over time
- **Crowd Entries Management**: Paginated table of visitor entry/exit records
- **Real-Time Updates**: Socket.IO integration for live alerts and occupancy updates
- **Responsive Design**: Modern UI that works across desktop viewports

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Socket.IO Client** for real-time updates
- **Axios** for HTTP requests
- **date-fns** for date formatting

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment.

## Project Structure

```
src/
├── components/       # Reusable UI components
├── contexts/         # React contexts (Auth)
├── pages/           # Page components (Login, Dashboard, Entries)
├── services/        # API and Socket services
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── App.tsx          # Main app component with routing
└── main.tsx         # Entry point
```

## API Endpoints

The application integrates with the following backend APIs:

- `POST /api/auth/login` - Authentication
- `POST /api/analytics/dwell` - Average dwell time
- `POST /api/analytics/footfall` - Today's footfall
- `POST /api/analytics/occupancy` - Occupancy timeseries
- `POST /api/analytics/demographics` - Demographics data
- `POST /api/analytics/entry-exit` - Entry/exit records (paginated)

## Socket.IO Events

- `alert` - Real-time alerts for entry/exit events
- `liveOccupancy` - Live occupancy count updates

## Deployment

This application can be deployed to any static hosting provider:

- **Netlify**: Drag and drop the `dist` folder or connect your Git repository
- **Vercel**: Connect your repository or use the Vercel CLI
- **GitHub Pages**: Use GitHub Actions to build and deploy
- **Render**: Connect your repository and set build command to `npm run build`
- **Surge**: Use `surge dist` after building

### Deployment Steps

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` directory to your chosen hosting provider

## Environment Variables

The API base URL is currently hardcoded in `src/services/api.ts`. For production, consider using environment variables:

```env
VITE_API_BASE_URL=https://hiring-dev.internal.kloudspot.com/api
VITE_SOCKET_URL=https://hiring-dev.internal.kloudspot.com
```

## Security

- Authentication tokens are stored in localStorage
- All protected routes require authentication
- Tokens are automatically included in API requests
- Automatic logout on 401 responses

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is created for the Crowd Management System assignment.


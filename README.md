# WebCraft

A digital services marketplace. Sellers list services, buyers order them, and admins manage the platform.

## Features
- Register/login with JWT and roles (buyer, seller, admin)
- Services with search, filter, sort and pagination
- Seller dashboard (create, edit, delete services)
- Orders with status tracking (pending, in progress, delivered, completed, cancelled)
- Reviews and ratings (completed orders only, one review per order)
- Notifications
- Admin dashboard (stats, users, services, orders, categories, reviews, contact messages)
- Contact form saved to the database
- Profile page (change name and password)

**Payment is in TEST MODE.** It only marks an order as paid. No real money is charged.

## Tech stack
- Client: React, Vite, Tailwind CSS, React Router
- Server: Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, helmet, express-rate-limit

## Setup
1. Install dependencies:

        npm install
        npm install --prefix server
        npm install --prefix client

2. Create `server/.env` from `server/.env.example` and fill in your own values.
   Never commit `.env` files.
3. Optional: create `client/.env` with `VITE_API_URL=http://localhost:5000/api`
   (this is already the default).
4. Start both apps:

        npm run dev

   Client: http://localhost:5173, Server: http://localhost:5000

## Environment variables (server)
| Name | Description |
| --- | --- |
| PORT | Server port (hosts like Render set it automatically) |
| CLIENT_URL | Allowed frontend origin for CORS, no trailing slash |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Long random string used to sign tokens |
| ADMIN_EMAIL / ADMIN_PASSWORD | Used by the seed script to create the admin |

## Environment variables (client)
| Name | Description |
| --- | --- |
| VITE_API_URL | Backend API address, for example https://your-api.onrender.com/api |

## Deployment
- Backend: Render web service, root directory `server`, build `npm install`, start `npm start`
- Frontend: Vercel, root directory `client`, set `VITE_API_URL`
- Database: MongoDB Atlas

## Security notes
- Passwords are hashed with bcrypt. Admin routes require the admin role.
- Auth and contact endpoints are rate limited.
- Replace the placeholder contact details before going live.
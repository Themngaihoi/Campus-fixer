# Campus Fix
An AI-powered MERN app to report and track hostel and campus problems.

## Problem
Complaints made verbally or in chat groups get delayed or forgotten.

## 5 Whys (verify with students or a warden)
1. Why are repairs delayed? Staff do not hear about them quickly.
2. Why? Complaints are passed on verbally or buried in chats.
3. Why? There is no single place to submit them.
4. Why does that matter? No one can see owner, priority or status.
5. Why not? There is no process to record, assign and follow up.

Root cause: no central, trackable complaint process.

## Run locally
1. `cd backend`, copy `.env.example` to `.env`, fill it in, then `npm install` and `npm run dev`
2. In a second terminal: `cd frontend`, `npm install`, `npm run dev`

## Deploy
- Backend on Render: root directory `backend`, build `npm install`, start `npm start`, add the `.env` values (except PORT)
- Frontend on Vercel: root directory `frontend`, set `VITE_API_URL` to the Render URL with no trailing slash

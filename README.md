# Zenspace

A task board where each user signs up, creates boards, and moves tasks between Todo, Doing, and Done.

**Live app:** https://zenspace-blond-rho.vercel.app

## What it does

- Sign up and log in with a hashed password and a JWT
- Create, open, and delete boards that belong only to the logged-in user
- Add tasks on a board, change status, edit the text, search, and delete
- Deleting a board also deletes that board's tasks

## Stack

- Frontend: React, Vite, Tailwind CSS, deployed on Vercel
- Backend: Express, MongoDB, Mongoose, JWT, deployed on Render

## Run it locally

Backend:

```bash
cd backend
npm install

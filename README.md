# TurfSpot

Multi-vendor sports turf booking platform. FIND. BOOK. PLAY.

Roles: Customer, Turf Owner, Admin.
Tech: React + Vite, Tailwind CSS, Node.js + Express, MySQL, JWT.

## Setup on a new computer

1. Install Node.js and XAMPP (MySQL). Start MySQL in the XAMPP Control Panel.
2. Clone the project:

```
git clone https://github.com/affanfahad69-boop/major-project.git
cd major-project
```

3. Backend:

```
cd backend
npm install
```

Create a file named `.env` inside `backend` with:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=turfspot
JWT_SECRET=turfspot_change_this_secret_123
```

Create the database tables and the admin account:

```
$env:Path += ";D:\xampp\mysql\bin"
Get-Content database\schema.sql | mysql -u root
node database\createAdmin.js
npm run dev
```

(Change `D:\xampp` if XAMPP is installed in another folder.)

4. Frontend (in a second terminal):

```
cd frontend
npm install
npm run dev
```

5. Open http://localhost:5173

## Admin login

Email: admin@turfspot.com
Password: Admin@123

## Daily routine

- Start of work: `git pull origin main`
- End of work: `git add .`, `git commit -m "message"`, `git push origin main`
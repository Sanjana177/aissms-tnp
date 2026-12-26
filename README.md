# AISSMS Training & Placement (TnP) Portal

A placement portal for AISSMS College of Engineering, Pune, with a public website and
separate dashboards for Admin, TPO and students.

| Part | Built with |
|---|---|
| `client/` | React, Vite, Tailwind CSS |
| `server/` | Node.js, Express, MongoDB with Mongoose, JWT, bcrypt |

## 1. What you need

- **Node.js 20.19 or newer** (22 LTS recommended). Check with `node -v`.
- **MongoDB**, in one of these ways:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) installed on your computer
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) database
  - Docker: `docker run -d --name tnp-mongo -p 27017:27017 -v tnp-data:/data/db mongo:8`

## 2. Install and run

Use two terminals.

**Terminal 1: the server**

```bash
cd server
npm install
cp .env.example .env      # Windows Command Prompt: copy .env.example .env
npm run seed              # adds the sample data
npm run dev               # http://localhost:5050
```

The values in `.env.example` work with a local MongoDB. For Atlas, put your connection
string in `MONGO_URI`, including a database name such as `/aissms_tnp`.

**Terminal 2: the client**

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

Open <http://localhost:5173>.

## 3. Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@aissms.demo | Demo@123 |
| TPO | tpo@aissms.demo | Demo@123 |
| Student | student@aissms.demo | Demo@123 |

These logins exist only on your own computer. A live site never gets them.

## 4. Sample data

`npm run seed` adds about 107 students, 14 companies, 20 drives, their applications and
6 announcements. **All of it is invented.** Department sizes, typical packages and the kinds of
recruiters follow the general pattern of the college's published information, but no real
student, company or placement result is used. The lists are in `server/src/sampleData/lists.js`.

Dates are set relative to today, so run it again if the open drives have expired. Every sample
record has `isDemo: true` in MongoDB and a "Sample" tag, and the public website shows a notice.

### On the live site, for a presentation

Log in as Admin. At the bottom of the **Overview** page, choose **Load sample data**, and
**Remove sample data** afterwards. Your own accounts and records stay.

- Nobody can log in as a sample student. To show the student side, open **Students**, edit a
  sample student and set a password. To show the TPO side, add a TPO account.
- Loading is blocked once the portal has a real placement drive.

### Switching to real data

```bash
cd server
npm run create-admin -- "Your Name" you@example.com "a-strong-password"
npm run seed:clear
```

Then log in as that admin, add TPO accounts and companies, and let students register.

- `seed` and `seed:clear` delete only sample records, plus any application by a sample student or
  to a sample drive. Records that you add yourself stay.
- **Add real records as new ones.** A sample record that you edit is still a sample and is
  deleted by `seed:clear`.
- `create-admin` also resets the password of an existing admin.

## 5. Logo and colours

The emblem in `client/src/assets/aissms-logo.png` is cropped from the banner on aissmscoe.com.
Ask the college to confirm that you may use it. To change it, replace that file. The colours
follow the red and blue of the same banner. The brand colours are at the top of `client/src/index.css`.

The college address, phone numbers and department list are in `client/src/utils/constants.js`.
They were taken from aissmscoe.com in December 2026. Check them before going live. The server
has its own copy of the department list in `server/src/config/constants.js`.

## 6. Who can do what

| | Admin | TPO | Student |
|---|---|---|---|
| Student accounts | view, add, edit, delete | view | own profile |
| TPO accounts | add, edit, delete | | |
| Companies | add, edit, delete | add, edit | public details |
| Drives | create, edit, close, delete | create, edit, close | view open drives, apply |
| Applications | view, change status | view, change status | own |
| Announcements | all | view all, change own | those for students or everyone |
| Reports | yes | yes | |

Rules worth knowing:

- A student can apply only while the drive is open, before its deadline, and if CGPA,
  backlogs, department and graduation year all match. The server checks this.
- MongoDB has a unique index on student and drive, so a second application is impossible.
- A company with drives, or a drive with applications, cannot be deleted. This protects
  placement records. Close the drive instead.
- Deleting a student also deletes their applications and results.
- Students enter their own marks. Check them against college records before you shortlist.
  An Admin can correct a profile.
- There is no email service, so an Admin resets forgotten passwords on the Students or
  TPO accounts page.

## 7. Project structure

```
aissms-tnp/
├── client/src/
│   ├── assets/        logo goes here
│   ├── components/    buttons, forms, tables, dialogs
│   ├── context/       login state and pop-up messages
│   ├── hooks/         loading data, forms, search delay
│   ├── layouts/       public website and dashboard frames
│   ├── pages/         public/, staff/ (Admin and TPO), student/
│   ├── services/      api.js, every call to the server
│   └── utils/         lists and date formats
├── server/src/
│   ├── config/        environment, database, lists
│   ├── models/        User, Company, Drive, Application, Announcement
│   ├── middleware/    login check, role check, validation, errors
│   ├── controllers/   what each endpoint does
│   ├── routes/        which address runs which controller
│   ├── utils/         eligibility and placement statistics
│   ├── sampleData/    invented records, and the code that adds and removes them
│   ├── seed.js
│   ├── createAdmin.js
│   └── server.js
├── server/tests/
├── render.yaml       settings for free hosting
└── docs/API.md        every endpoint
```

## 8. Tests

With MongoDB running:

```bash
cd server
npm test
```

The tests use a separate database, `aissms_tnp_test`, which they empty first. Set
`MONGO_URI_TEST` to use another address. Its database name must contain "test".

## 9. Putting it online for free

`render.yaml` sets up the live site on [Render](https://render.com), with the database on
[MongoDB Atlas](https://www.mongodb.com/atlas). One Render service runs the API and serves the website.

1. In Atlas, create a **Free** cluster and a database user. Under **Network Access**, allow
   the addresses that Render uses. Copy the connection string and add `/aissms_tnp` before the `?`.
2. In Render, choose **New > Blueprint** and select this repository. Render asks for:
   - `MONGO_URI`: the connection string from Atlas
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 or more characters): the first admin account
3. Open the address that Render shows and log in as that admin.

The live site starts empty, with one admin. To fill it for a presentation, see section 4. The seed
script refuses to run in production, because everyone can read the demo password. After the
first start, you can delete `ADMIN_PASSWORD` in Render. The account stays.

Free limits (checked in December 2026): Render puts the site to sleep after 15 minutes without
visitors, and the next visit takes about a minute. Render does not recommend its free plan for
production. Atlas gives 512 MB and pauses a free database after 30 days without use.

To host the two parts separately instead, build the client with `VITE_API_URL` set to the
address of the API, and set `CLIENT_URL` on the server to the address of the website.

## 10. If something goes wrong

| Message | What to do |
|---|---|
| Could not connect to MongoDB | Start MongoDB, or correct `MONGO_URI`. For Atlas, allow your IP address under Network Access. |
| Missing environment variables | Copy `server/.env.example` to `server/.env`. |
| Could not reach the server | Start the server in terminal 1. |
| Port 5050 is in use | Change `PORT` in `server/.env` and the proxy address in `client/vite.config.js`. |

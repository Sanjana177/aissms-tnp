# API

Base address in development: `http://localhost:5050/api`. Requests and answers are JSON.

Log in first, then send the token with each request that needs a role:

```
Authorization: Bearer <token>
```

Example:

```bash
curl -X POST http://localhost:5050/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tpo@aissms.demo","password":"Demo@123"}'
```

## Errors

```json
{ "message": "Please correct the highlighted fields.", "errors": { "phone": "Enter a 10-digit mobile number." } }
```

`errors` is present only for form fields. Status codes: `400` invalid data, `401` not logged in,
`403` not allowed or not eligible, `404` not found, `409` duplicate or still in use,
`429` too many failed logins, `500` server error.

## Public

| Method | Address | Purpose |
|---|---|---|
| GET | `/health` | Is the server running |
| GET | `/public/home` | Headline figures, open drives and public notices |
| GET | `/public/stats?graduationYear=` | Placement statistics |
| GET | `/public/companies` | Recruiters, without HR contacts |

## Accounts

| Method | Address | Role | Purpose |
|---|---|---|---|
| POST | `/auth/register` | none | Register a student. Returns `token` and `user` |
| POST | `/auth/login` | none | Log in. Returns `token` and `user` |
| GET | `/auth/me` | any | The logged-in account |

Register: `name`, `email`, `password`, `prn`, `phone`, `department`, `graduationYear`.

## Students

| Method | Address | Role | Purpose |
|---|---|---|---|
| PUT | `/students/me` | student | Update own profile |
| GET | `/students?search=&department=&graduationYear=&page=&limit=` | admin, tpo | List students |
| GET | `/students/:id` | admin, tpo | One student with applications |
| POST | `/students` | admin | Add a student |
| PUT | `/students/:id` | admin | Edit a student. `password` is optional |
| DELETE | `/students/:id` | admin | Delete a student and their applications |

Profile: `name`, `phone`, `department`, `graduationYear` (required), `cgpa`, `activeBacklogs`,
`tenthPercent`, `twelfthPercent`, `skills` (list), `resumeUrl`, `linkedinUrl`.
Admin can also send `email`, `prn`, `password` and `isActive`.

## TPO accounts

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/tpos` | admin | List |
| POST | `/tpos` | admin | Add: `name`, `email`, `password` |
| PUT | `/tpos/:id` | admin | Edit: `name`, `email`, optional `password`, `isActive` |
| DELETE | `/tpos/:id` | admin | Delete |

## Companies

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/companies?search=` | admin, tpo | List with number of drives |
| POST | `/companies` | admin, tpo | Add |
| PUT | `/companies/:id` | admin, tpo | Edit |
| DELETE | `/companies/:id` | admin | Delete, if it has no drives |

Fields: `name`, `industry`, `location` (required), `website`, `description`, `hrName`, `hrEmail`, `hrPhone`.

## Placement drives

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/drives` | any | Staff: all drives with counts. Student: open drives with `eligible`, `reasons`, `application` |
| GET | `/drives/:id` | any | One drive |
| POST | `/drives` | admin, tpo | Create |
| PUT | `/drives/:id` | admin, tpo | Edit |
| PATCH | `/drives/:id/status` | admin, tpo | `{ "status": "Open" }` or `"Closed"` |
| DELETE | `/drives/:id` | admin | Delete, if nobody has applied |

```json
{
  "company": "<company id>",
  "title": "Software Engineer",
  "description": "Work, skills and selection rounds",
  "jobType": "Full-time",
  "location": "Pune",
  "packageLpa": 6.5,
  "eligibility": {
    "minCgpa": 7,
    "maxBacklogs": 0,
    "departments": ["Computer Engineering"],
    "graduationYears": [2027]
  },
  "deadline": "2027-01-15T11:30:00.000Z",
  "driveDate": "2027-01-20T04:30:00.000Z",
  "status": "Open"
}
```

`jobType` is `Full-time`, `Internship` or `Internship + Full-time`. `driveDate` is optional.

## Applications

| Method | Address | Role | Purpose |
|---|---|---|---|
| POST | `/applications` | student | Apply: `{ "driveId": "<drive id>" }` |
| GET | `/applications/mine` | student | Own applications with status history |
| GET | `/applications?drive=&status=&search=&page=&limit=` | admin, tpo | List applications |
| PATCH | `/applications/:id/status` | admin, tpo | `Applied`, `Shortlisted`, `Selected` or `Rejected` |

## Announcements

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/announcements` | any | Students get those for `everyone` and `students` |
| POST | `/announcements` | admin, tpo | Publish: `title`, `message`, `audience` |
| PUT | `/announcements/:id` | admin, tpo | Edit. A TPO can edit only their own |
| DELETE | `/announcements/:id` | admin, tpo | Delete. A TPO can delete only their own |

`audience` is `everyone`, `students` or `tpo`.

## Dashboard statistics

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/stats/overview` | admin, tpo | Overview page |
| GET | `/stats/placements?graduationYear=` | admin, tpo | Report with selected students |
| GET | `/stats/student` | student | Student overview counts |

## Sample data

| Method | Address | Role | Purpose |
|---|---|---|---|
| GET | `/sample-data` | admin | How many sample records there are, and whether more can be loaded |
| POST | `/sample-data` | admin | Replace the sample records with a fresh set. `409` if real drives exist |
| DELETE | `/sample-data` | admin | Remove all sample records |

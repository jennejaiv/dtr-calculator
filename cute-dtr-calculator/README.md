# Duty Hours Calculator ♡

A small, responsive DTR calculator built with plain HTML, CSS, and JavaScript. No database, login, API keys, or build step required.

## Shift rules

- Morning: scheduled start 8:00 AM, scheduled end 5:00 PM, maximum credited time 9 hours.
- Night: scheduled start 5:00 PM, scheduled end 8:00 AM the following day, maximum credited time 15 hours.
- Early time-in does not add credited time.
- Lateness is calculated from the scheduled start and displayed separately.
- Time above the credited-time cap is not counted as overtime.

## Preview locally

Open `index.html` in a browser.

## Deploy to Vercel

1. Upload the contents of this folder to a GitHub repository (not the ZIP file itself).
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Other**.
4. Build command: leave blank.
5. Output directory: `.` (or leave the default if Vercel detects the static site).
6. Click **Deploy**.

The app is static and can be hosted on Vercel without a database.

SchoolBus Connect - project package
===================================
react-app/            Frontend (React + Vite)  <- the full, up-to-date project
server/               Node + Express + Nodemailer: sends REAL emails through Gmail
legacy-html-css-js/   OLD plain HTML/CSS/JS version (does NOT have the new features below)

RUN
---
Terminal 1 (email server - needed for real Gmail messages):
  cd server
  npm install
  copy .env.example to .env and fill GMAIL_USER and GMAIL_APP_PASSWORD
  npm start                       -> http://localhost:5000
Terminal 2 (website):
  cd react-app
  npm install
  npm run dev                     -> http://localhost:5173
(If the server is on another address, create react-app/.env with VITE_API_URL=https://your-server)

GMAIL SETUP (real emails)
  1. Use a Gmail account for the system (e.g. yourschoolbus@gmail.com).
  2. Turn on 2-Step Verification, then create an "App password" (Google Account > Security > App passwords).
  3. Put the Gmail and the 16-character app password in server/.env  (never share it or commit it).
  4. In the website: Admin portal > "Admin notifications" > enter the admin Gmail > "Send test".
     Parents add their Gmail when registering a student. Driver adds Gmail on the Driver page.
  Without the server running you still get the pop-up messages in the website, but no email.

SECURITY - who can use the website
  * Only REGISTERED SCHOOLS can log in. Every login needs the school code. Unregistered schools are denied.
    Schools are listed in react-app/src/data.js (SCHOOLS). Demo codes: GHS2026 (Greenwood), SMPS2026 (St. Mary's), SIIS2026 (Sunrise). Admin password: admin123.
  * Parents: the School Admin first registers the parent's phone number ("Registered parents & students" card). Only those phone
    numbers can create an account. Demo parent phones: 9900000011, 9900000012 (Greenwood).
  * One student per parent account. A student (same admission number, or same name + class) can NEVER be registered by a second parent:
    the request is denied, the school admin gets an alert and the attempt is listed under "Blocked registration attempts".
    Only the School Admin can "Release" a student registration.
  * Driver / conductor log in with the phone number registered with their bus. Student login = school code + admission number + parent phone (read-only).
  * Every school only ever sees its own buses, parents, messages, feedback and issues.
  IMPORTANT: this demo keeps the registry in the browser (localStorage), so it protects the demo flow only. For real deployment the same
  checks must run on the server with a database (the Node server in /server is the place to add them).

LANGUAGE
  Button in the top bar: ಕನ್ನಡ / English. The whole app is translated. (With a Google Maps key, map labels also switch to Kannada
  after a refresh.)

GOOGLE MAP (optional but recommended)
  - With a key: real Google Maps (all area names, roads, satellite). Create react-app/.env (copy .env.example) and set VITE_GOOGLE_MAPS_KEY=your_key
    (Google Cloud Console > enable "Maps JavaScript API" > Credentials > API key). For the single HTML file, paste the key into window.GOOGLE_MAPS_KEY="".
  - Without a key: a Google-style map with area names, Map / Satellite switch (satellite also shows place names), Google-like controls.
  Both show the road route (passed part RED, remaining BLUE), named stops, the moving bus, Follow, and "Open in Google Maps".

PAGES BY ROLE (each role only sees its own pages)
  Parent        -> Parent portal | Student portal | Feedback | Issues
  Student       -> Student portal (read-only)
  Driver        -> Driver portal | Late students | SOS emergency
  School Admin  -> School Admin | Parent feedback | Late students | Bus issues
  Parent portal : live tracking of the parent's one student + "My child will be late" message to the driver (and admin), with replies.
  Student portal: register ONE student (name, class, admission no., bus, pickup stop, Parent Gmail).
  Feedback / Issues: separate pages; stored ONLY in the School Admin portal.
  Driver portal : bus status.  Late students: all parent messages for the bus + reply.  SOS emergency: SOS button + "Report a bus issue"
                  (stored in the admin "Bus issues" page; reported as Driver or Conductor).
  School Admin  : fleet tracking, register/edit/delete buses, register parents, release students, blocked attempts, admin Gmail.
  Parent feedback: all parent feedback + parent issues.  Late students: all late messages + reply.  Bus issues: all SOS + driver/conductor issues.

MOBILE APP
  PWA: npm run build, host dist/ on HTTPS, then "Install app" / "Add to Home Screen".
  Android APK: npm run cap:add (once), npm run cap:sync, npm run cap:open -> Android Studio > Build APK.

NOTES
  GPS is SIMULATED. Data resets on refresh (no database yet). Stop coordinates are approximate Bengaluru placeholders.
  Real version: ESP32 + NEO-6M GPS -> Node/Express + Socket.IO -> MongoDB -> website.

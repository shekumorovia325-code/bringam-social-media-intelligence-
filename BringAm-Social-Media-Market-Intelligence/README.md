# BringAm Social Media Market Intelligence

A beginner-friendly frontend dashboard built with HTML, CSS and JavaScript.

## Run in VS Code
1. Extract this folder.
2. Open the `BringAm-Social-Media-Market-Intelligence` folder in VS Code.
3. Open `index.html` in a browser, or install the **Live Server** extension in VS Code.
4. Right-click `index.html` and choose **Open with Live Server**.

## How to use
- Choose a section from the left sidebar.
- Use **Sign out** in the top bar to end the current demo account session, then sign in with another demo account.
- As Social Media Staff, click **Add performance** to enter or update platform performance data.
- Enter a platform, post name, your name, date, reach, likes, comments, shares and views.
- Supported platforms are Facebook, Instagram and TikTok. Older LinkedIn/X records remain stored but are hidden from the app and its metrics.
- Save the record. The dashboard updates automatically.
- Records are stored in your browser's LocalStorage.
- The Social Media Manager can submit reports from **Reports**. The CEO can sign in in the same browser and review those saved reports.

## Important notes
- The figures shown at first are sample/demo data, not actual BringAm account data.
- The January-to-December engagement line chart currently uses illustrative sample values.
- The follower KPI is a sample figure until follower-count tracking is added.
- Chart.js is loaded from a CDN, so an internet connection is needed for charts.
- LocalStorage is only for a single-browser demonstration. A real multi-user system needs a backend, database, secure authentication and platform API access.
- The Font Awesome kit link in `index.html` is optional and can be removed; the interface currently uses text symbols for icons.


## Demo user accounts
Use these accounts on the login screen:

| Role | Email | Password |
|---|---|---|
| CEO | ceo@bringam.com | CEO123 |
| Social Media Manager | social@bringam.com | Manager123 |
| Staff | staff@bringam.com | Staff123 |

### Demo permissions
- **CEO:** Can view the dashboard and submitted reports. Cannot add or modify performance data.
- **Social Media Manager:** Can view the dashboard and social performance records, access content and audience insights, and submit reports to the CEO. Cannot add, edit or delete performance records.
- **Staff:** Can access dashboard, social performance and content performance. Can add, edit and delete performance records for the supported platforms.

### Security warning
These are demonstration accounts implemented in frontend JavaScript. Anyone who inspects the source code can see the demo passwords, and browser-side role restrictions are not secure access control. Before using real employee accounts, move authentication and permissions to a backend (for example PHP) and store users/password hashes in a database. Never use these demo passwords for real accounts.

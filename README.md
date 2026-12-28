# DailyNest – General Store Management Website

**Everything You Need, Every Day.**

DailyNest is a web-based general store management website designed to help customers view available products, check prices and stock, and access shop information. It also provides an admin dashboard for managing products, inventory, restock requirements, shop details, and UPI payment information.

## Live Demo

🔗 **Live Website:** [https://dailynest-phi.vercel.app/]

## Features

### Customer Features
- Browse available products and categories.
- View product prices and stock quantities.
- Search and filter products.
- View shop contact information and location.
- Check daily opening hours.
- View UPI ID and payment QR code.
- No customer registration or login required.

### Admin Features
- Secure admin login using Firebase Authentication.
- Add, edit, and delete products.
- Update product prices and stock quantities.
- Manage the restock list.
- Update shop details and opening hours.
- Manage UPI payment information.

## Product Categories

- Stationery
- Groceries & Snacks
- Personal Care
- Household Essentials

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| Firebase Authentication | Admin login |
| Cloud Firestore | Database |
| Vercel | Deployment |
| Git & GitHub | Version control |

## Project Structure

```text
DailyNest/
│
├── public/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   ├── index.css
│   ├── firebase.js
│   │
│   ├── CustomerHome.jsx
│   ├── CustomerHome.css
│   │
│   ├── ProductManagement.jsx
│   ├── ProductManagement.css
│   │
│   ├── RestockManagement.jsx
│   ├── RestockManagement.css
│   │
│   ├── ShopDetails.jsx
│   └── ShopDetails.css
│
├── index.html
├── package.json
└── README.md
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/krishnapriya609/DailyNest.git
```

### 2. Open the project folder

```bash
cd DailyNest
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## Firebase Configuration

DailyNest uses Firebase Authentication and Cloud Firestore.

To run your own instance:

1. Create a Firebase project.
2. Register a web application.
3. Enable Email/Password Authentication.
4. Create a Cloud Firestore database.
5. Configure the Firebase connection in `src/firebase.js`.
6. Set appropriate Firestore security rules.

**Security Note:** Do not upload private credentials or service account keys to GitHub. Use environment variables for configuration values when appropriate, and enforce admin permissions through Firestore security rules.

## Future Improvements

- Separate payment management dashboard.
- English and Malayalam language support.
- Improved mobile responsiveness.
- Enhanced inventory reporting.
- Integration with merchant payment transaction records.

## Author

**Krishnapriya A R**

BTech Computer Science and Engineering Student

GitHub: [@krishnapriya609](https://github.com/krishnapriya609)

---

*DailyNest – Everything You Need, Every Day.*

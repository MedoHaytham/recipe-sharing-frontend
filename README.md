# Cucinare Frontend 🎨 - Next.js Documentation

This is the Next.js client-side application for Cucinare. It uses **Next.js 14 (App Router)** and **React 18** with premium **Vanilla CSS** and transitions to deliver a smooth user experience.

---

## ⚡ Key Frontend Features

### 🍪 Cookie-Based Authentication
- **Secure Token Storage**: The application saves the user authentication JWT token inside the client-side cookies (`cucinare_token`).
- **Authorization Flow**: API requests retrieve this token automatically using the helper script to authenticate requests to protected endpoints.
- **Dynamic Navbar**: Link visibility depends on the user state (e.g., "Submit Recipe" is hidden if logged out).

### 🔄 No-Flash Page Hydration
Next.js Server-Side Rendering (SSR) could cause transient UI flashing where logged-out controls are shown for a second before the client reads the cookie and updates the state. To resolve this:
- We use a `mounted` check in `useEffect` to defer rendering dynamic authentication controls until the client is fully hydrated.

### 👤 Unified User Dashboard
The Profile page (`/profile`) adapts dynamically to the logged-in user's role:
- **My Profile Tab**: Update user email & name (via `PATCH /updateMe`).
- **My Recipes Tab**: Displays the user's recipes with deletion support (via `DELETE /deleteMyRecipe/:id`).
- **All Recipes Tab (Admins Only)**: Allows admins to browse and delete any recipe in the database (via `DELETE /recipes/:id`).
- **Security Tab**: Update password forms (via `PATCH /updateMyPassword`).
- **Account Tab**: Deactivate/delete account page.

---

## 📂 Project Directory Structure

- **`app/`**: Next.js folder-based route directories:
  - `page.js`: Landing page showcasing category badges and popular recipes.
  - `login/`: Authentication page containing Signup & Sign-in forms.
  - `recipes/`: Filterable search engine for browsing recipes.
  - `submit/`: Authorized form to upload new recipes.
  - `profile/`: Dashboard managing users and administration tools.
- **`components/`**: Core reusable visual elements:
  - `Navbar.js`: Main responsive top navigation with auth guards.
  - `Footer.js`: Bottom footer with quick links.
  - `RecipeCard.js`: Card representation of a recipe with conditional delete controls.
  - `Toast.js`: Global notification system.
- **`lib/`**: Helpers and utility scripts:
  - `api.js`: Standardized wrappers for asynchronous fetch calls to backend APIs.
  - `store.js`: Cookie getters/setters and local session user controls.

---

## 💻 Running the Frontend

Install dependencies:
```bash
npm install
```

Start Next.js Development Server:
```bash
npm run dev
```

Build for Production:
```bash
npm run build
```

Start Production server:
```bash
npm run start
```

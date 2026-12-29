# BistroScan — QR Menu & Live Restaurant Operations Platform

A full-stack, real-time dining platform featuring QR-connected digital menus, instant guest ordering, secure checkout, live kitchen display (KDS), and physical table tent card generation.

---

## ⚠️ Important Note for VS Code Users (Why "Live Server" Doesn't Work)

If you right-clicked `index.html` and clicked **"Open with Live Server"**, you will see a blank page or console errors. 

**Here is why:**
- **Live Server** is designed only for basic static HTML, vanilla CSS, and plain JavaScript files.
- This application is a modern **full-stack React 19 + TypeScript + Vite + Express** application. Browsers cannot directly run `.tsx` (React/TypeScript) files or compile Tailwind CSS without the Vite compiler.
- Furthermore, the backend order sync, KDS tickets, and table calls run on a Node.js Express server (`server.ts`).

---

## 🚀 How to Run the Project in VS Code (Step-by-Step)

### Prerequisites
Make sure you have **Node.js** installed on your computer.
- If you don't have it, download and install the **LTS version** from [https://nodejs.org](https://nodejs.org).
- To verify it's installed, open your computer's terminal and type:
  ```bash
  node -v
  npm -v
  ```

---

### Step 1: Open the Project in VS Code
1. Open **Visual Studio Code**.
2. Click **File** > **Open Folder...** (or press `Ctrl+O` / `Cmd+O`).
3. Select the extracted project folder (the folder containing `package.json`).

---

### Step 2: Open the Built-in Terminal in VS Code
- Press `Ctrl + ~` (on Windows/Linux) or `Cmd + ~` (on Mac).
- Or in the top menu, click **Terminal** > **New Terminal**.

---

### Step 3: Install Project Dependencies
In the terminal at the bottom of VS Code, type the following command and press **Enter**:
```bash
npm install
```
*(This will download all necessary packages like React, Vite, Express, Lucide icons, etc. into `node_modules`.)*

---

### Step 4: Start the Development Server
Once installation completes, run:
```bash
npm run dev
```

You should see output similar to:
```
[Bistro] Full-Stack Server running at http://0.0.0.0:3000
```

---

### Step 5: Open the App in Your Browser
Open your browser (Chrome, Edge, Safari, Firefox) and navigate to:
```
http://localhost:3000
```

🎉 **Your app is now live with full React rendering, instant QR table menus, and live kitchen sync!**

---

## 🔑 Demo Access & Credentials

- **Customer View**: Scan any table QR or visit `http://localhost:3000/?table=4` (or any table 1–5, Bar 1–2).
- **Staff / Kitchen Display (KDS) & QR Manager**: Click **"Staff Terminal Access"** in the top navigation or the footer.
  - **Staff Security PIN**: `1234`
  - (Or simply click the **"Demo Fast Access (PIN: 1234)"** quick button).

---

## 🛠️ Available Scripts in VS Code Terminal

| Command | Description |
|---|---|
| `npm run dev` | Starts the full-stack Express + Vite dev server at `http://localhost:3000` |
| `npm run build` | Compiles and builds the production-ready bundle into the `dist/` folder |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking with zero emit |

---

## 📁 Key Project Structure

```
├── .bistro_db.json         # Local persistent JSON database for orders and requests
├── index.html              # HTML entry point loaded by Vite
├── package.json            # Scripts and project dependencies
├── server.ts               # Express full-stack server & Real-time SSE / REST endpoints
├── vite.config.ts          # Vite configuration and Tailwind CSS integration
├── src/
│   ├── main.tsx            # React root application mount point
│   ├── App.tsx             # Main view router (Customer Menu, Staff KDS, QR Stand Manager)
│   ├── index.css           # Global Tailwind CSS import
│   ├── types/
│   │   └── restaurant.ts   # Core TypeScript interfaces (Order, MenuItem, Table, etc.)
│   ├── context/
│   │   └── RestaurantContext.tsx # Authoritative real-time state, cart, orders, and sync engine
│   ├── data/
│   │   └── mockMenu.ts     # Initial artisanal menu items, dining stations, and drinks
│   └── components/
│       ├── Navbar.tsx      # Top bar with table selector, live sync badge, and staff toggle
│       ├── Customer/       # Menu catalog, dish modal, cart drawer, checkout, order tracker
│       ├── Staff/          # KDS ticket board, Kanban status switcher, service calls, 86'd stock
│       └── QR/             # Table QR Stand generator, print tent card preview, camera scanner
```

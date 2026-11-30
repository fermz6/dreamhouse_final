
import { useState } from "react";
import { House } from "lucide-react";

import Navbar from "./components/Navbar";

import Live from "./pages/Live";
import History from "./pages/History";
import Control from "./pages/Control";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("live");

  return (
    <div className="container py-4">

      {/* Main header */}
      <header className="text-center mb-4">

        <House
          size={55}
          className="text-barbie mb-3"
        />

        <h1 className="display-4 fw-bold text-barbie">
          Barbie Dreamhouse Dashboard
        </h1>

        <p className="text-secondary">
        Fernanda Magaña Zapata A01663341 | Vanessa Jacqueline Troncoso Ortega A01663244
        </p>

      </header>

      {/* Navigation */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Active page */}
      <main>

        {activePage === "live" && <Live />}

        {activePage === "history" && <History />}

        {activePage === "control" && <Control />}

      </main>

      {/* Footer */}
      <footer className="text-center text-secondary
                         small mt-5 pb-3">

        Team 3 | November 2026

      </footer>

    </div>
  );
}

export default App;

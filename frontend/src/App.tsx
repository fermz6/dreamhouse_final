import { useState } from "react";

import type { Page } from "./types";

import Navbar from "./components/Navbar";

import Live from "./pages/Live";
import History from "./pages/History";
import Control from "./pages/Control";

import "./App.css";

function App() {

  const [activePage, setActivePage] =
    useState<Page>("live");

  return (
    <div className="container py-4">

      {/* Main header */}


      <header className="dreamhouse-header">

        <span className="header-sparkle sparkle-one">✦</span>
        <span className="header-sparkle sparkle-two">✧</span>
        <span className="header-sparkle sparkle-three">✦</span>
        <span className="header-sparkle sparkle-four">✧</span>

        <div className="dreamhouse-logo-container">
          <img
            src="/barbie.png"
            alt="Barbie"
            className="dreamhouse-logo"
          />
        </div>

        <h1 className="dreamhouse-title">
          Barbie Dreamhouse
        </h1>

        <p className="dreamhouse-subtitle">
          Dashboard
        </p>

        <div className="dreamhouse-divider">
          <span></span>
          <span>♥</span>
          <span></span>
        </div>

        <p className="dreamhouse-authors">
          Fernanda Magaña Zapata A01663341
          <span className="authors-separator"> &amp; </span>
          Vanessa Jacqueline Troncoso Ortega A01663244
        </p>

        <span className="dreamhouse-team">
          TEAM 3
        </span>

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
    </div>
  );
}

export default App;


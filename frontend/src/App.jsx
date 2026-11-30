import { House } from "lucide-react";

function App() {
  return (
    <div className="container py-5 text-center">

      <House size={60} className="text-barbie mb-3" />

      <h1 className="display-4 fw-bold text-barbie">
        Barbie Dreamhouse
      </h1>

      <p className="text-secondary">
        Smart Home Dashboard
      </p>

      <div className="card shadow-sm border-0 p-4 mt-4">
        <h3>Welcome to Dreamhouse</h3>

        <p>React and Bootstrap are working!</p>

        <button className="btn btn-barbie">
          Live Dashboard
        </button>
      </div>

    </div>
  );
}

export default App;

import { Link, Routes, Route } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import ReportItem from './pages/ReportItem';
import BrowseItems from './pages/BrowseItems';
import MyReports from './pages/MyReports';
import MyClaims from './pages/MyClaims';
import ReviewClaims from './pages/ReviewClaims';
import Chat from './pages/Chat';

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-4">
        <Link className="navbar-brand fw-bold" to="/">
          CampusConnect
        </Link>

        <div className="ms-auto">
          <Link to="/login" className="btn btn-outline-light me-2">
            Login
          </Link>

          <Link to="/register" className="btn btn-light">
            Register
          </Link>
        </div>
      </nav>

      {/* Main homepage content */}
      <main className="home-content">

        {/* Hero Section */}
        <section className="container-fluid text-center py-5 px-4">
          <h1 className="display-4 fw-bold">
            Lost Something on Campus?
          </h1>

          <h2 className="fw-bold mb-4 text-dark">
            Find It. Report It. Reunite.
          </h2>

          <p className="lead text-secondary">
            CampusConnect helps students report lost belongings
            and find items discovered around their college.
          </p>

          <div className="mt-4">
            <Link to="/items" className="btn btn-teal btn-lg me-3">
              Browse Items
            </Link>

            <Link to="/login" className="btn btn-teal btn-lg">
              Report an Item
            </Link>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="container-fluid py-5 px-4">
          <h2 className="text-center fw-bold mb-4">
            How It Works
          </h2>

          <div className="row text-center g-4">

            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h3>Report</h3>
                <p>
                  Report an item you've lost or found on campus.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h3>Search</h3>
                <p>
                  Browse listings to find your missing belongings.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm p-4 h-100">
                <h3>Reunite</h3>
                <p>
                  Submit a claim and reconnect with your belongings.
                </p>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-dark text-white text-center py-3">
        © 2026 CampusConnect | Built for Students
      </footer>

    </div>
  );
}

function Items() {
  return (
    <div className="container py-5">
      <h2>Browse Lost & Found Items</h2>
      <p>Item listings will appear here soon.</p>
      <Link to="/" className="btn btn-primary">
        Home
      </Link>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="container-fluid py-5 px-4">
      <h1 className="fw-bold">Welcome to CampusConnect! </h1>

      <p className="text-secondary">
        Manage your lost and found items here.
      </p>

      <div className="row g-4 mt-3">

        <div className="col-md-4">
          <div className="card shadow-sm p-4 h-100">
            <h3>Report an Item</h3>
            <p>Report something you lost or found.</p>

            <Link to="/report" className="btn btn-primary">
              Report Item
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-4 h-100">
            <h3>Browse Items</h3>
            <p>Explore reported lost and found items.</p>

            <Link to="/items" className="btn btn-primary">
              Browse Items
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-4 h-100">
            <h3>Review Claims</h3>
            <p>Review claims submitted for your found items.</p>

            <Link to="/review-claims" className="btn btn-primary">
              Review Claims
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-4 h-100">
            <h3>My Reports</h3>
            <p>View and manage the items you have reported.</p>

            <Link to="/my-reports" className="btn btn-primary">
              View My Reports
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/report" element={<ReportItem />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/items" element={<BrowseItems />} />
      <Route path="/my-reports" element={<MyReports />} />
      <Route path="/my-claims" element={<MyClaims />} />
      <Route path="/review-claims" element={<ReviewClaims />} />
      <Route path="/chat/:claimId" element={<Chat />} />
    </Routes>
  );
}

export default App;

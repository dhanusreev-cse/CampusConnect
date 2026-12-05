
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('access');

    if (!token) {
      setError('Please log in to view your claims.');
      setLoading(false);
      return;
    }

    axios.get('/api/claims/', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(response => setClaims(response.data))
      .catch(err => {
        setError(
          err.response?.data?.detail ||
          'Unable to load your claims.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const getStatusClass = (claim) => {
    if (claim.item_status === 'CLOSED') return 'bg-success';
    if (claim.status === 'APPROVED') return 'bg-success';
    if (claim.status === 'REJECTED') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  const getDisplayStatus = (claim) => {
    if (claim.item_status === 'CLOSED') return 'RETURNED';
    return claim.status;
  };

  return (
    <div className="container-fluid px-4 py-5">
      <div className="mb-4">
        <h1 className="fw-bold">My Claims</h1>
        <p className="text-secondary">
          Track the status of items you have claimed.
        </p>
      </div>

      {loading && <p>Loading your claims...</p>}
      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card shadow-sm p-3">
                <h6 className="text-secondary">Total Claims</h6>
                <h2>{claims.length}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm p-3">
                <h6 className="text-secondary">Pending</h6>
                <h2>{claims.filter(c => c.status === 'PENDING').length}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm p-3">
                <h6 className="text-secondary">Approved</h6>
                <h2>{claims.filter(c => c.status === 'APPROVED' && c.item_status !== 'CLOSED').length}</h2>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card shadow-sm p-3">
                <h6 className="text-secondary">Returned</h6>
                <h2>{claims.filter(c => c.item_status === 'CLOSED').length}</h2>
              </div>
            </div>
          </div>

          {claims.length === 0 ? (
            <div className="text-center py-5">
              <h4>No claims submitted yet!</h4>
              <p className="text-secondary">
                Browse found items and submit a claim if one belongs to you.
              </p>
              <Link to="/items" className="btn btn-primary">
                Browse Items
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {claims.map(claim => (
                <div className="col-md-6 col-lg-4" key={claim.id}>
                  <div className="card shadow-sm h-100">
                    <div className="card-body">
                      <h5 className="fw-bold">{claim.item_name}</h5>

                      <p className="text-secondary">{claim.message}</p>

                      <p>
                        <strong>Claim ID:</strong> #{claim.id}
                      </p>

                      <p>
                        <strong>Submitted:</strong>{' '}
                        {new Date(claim.created_at).toLocaleDateString()}
                      </p>

                      <p className="mb-3">
                        <strong>Status:</strong>{' '}
                        <span className={`badge ${getStatusClass(claim)}`}>
                          {getDisplayStatus(claim)}
                        </span>
                      </p>

                      {claim.status === 'APPROVED' && (
                        <Link
                          to={`/chat/${claim.id}`}
                          className="btn btn-primary w-100"
                        >
                          Open Chat
                        </Link>
                      )}

                      {claim.item_status === 'CLOSED' && (
                        <div className="alert alert-success mt-3 mb-0">
                          Your item has been marked as returned by the finder.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyClaims;

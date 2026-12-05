
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function MyReports() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('access');

  useEffect(() => {
    if (!token) {
      setError('Please log in to view your reports.');
      setLoading(false);
      return;
    }

    axios.get('/api/items/my-reports/', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(response => setItems(response.data))
      .catch(() => setError('Unable to load your reports.'))
      .finally(() => setLoading(false));
  }, [token]);

  const getImageUrl = (image) => {
    if (!image) return null;

    if (image.startsWith('http')) {
      return image;
    }

    return `http://127.0.0.1:8000${image.startsWith('/') ? image : `/${image}`}`;
  };

  const deleteReport = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this report?'
    );

    if (!confirmed) return;

    try {
      await axios.delete(`/api/items/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setItems(previous => previous.filter(item => item.id !== id));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to delete this report.'
      );
    }
  };

  return (
    <div className="container-fluid px-4 py-5">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold">My Reports</h1>
          <p className="text-secondary">
            Manage the lost and found items you have reported.
          </p>
        </div>

        <Link to="/report" className="btn btn-primary">
          + Report an Item
        </Link>
      </div>

      {loading && <p>Loading your reports...</p>}
      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && (
        <>
          <p className="text-secondary">
            Total reports: {items.length}
          </p>

          <div className="row g-4">
            {items.map(item => (
              <div className="col-sm-6 col-lg-4 col-xl-3" key={item.id}>
                <div className="card shadow-sm h-100">

                  {getImageUrl(item.image) && (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="card-img-top"
                      style={{
                        height: '190px',
                        width: '100%',
                        objectFit: 'contain',
                        backgroundColor: '#f8f9fa'
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <div className="card-body">

                    <span className={`badge ${
                      item.item_type === 'LOST'
                        ? 'bg-danger'
                        : 'bg-success'
                    }`}>
                      {item.item_type}
                    </span>

                    <h5 className="mt-3">{item.name}</h5>

                    <p>{item.description}</p>

                    <p className="mb-1">
                      <strong>Location:</strong> {item.location}
                    </p>

                    <p className="mb-2">
                      <strong>Date:</strong> {item.date}
                    </p>

                    <p>
                      <strong>Status:</strong>{' '}
                      <span className={`badge ${
                        item.status === 'OPEN'
                          ? 'bg-primary'
                          : item.status === 'CLAIMED'
                            ? 'bg-warning text-dark'
                            : 'bg-secondary'
                      }`}>
                        {item.status}
                      </span>
                    </p>

                    <button
                      className="btn btn-outline-danger w-100"
                      onClick={() => deleteReport(item.id)}
                    >
                      Delete Report
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>

          {items.length === 0 && (
            <div className="text-center py-5">
              <h4>No reports yet!</h4>
              <p className="text-secondary">
                Your reported items will appear here.
              </p>

              <Link to="/report" className="btn btn-primary">
                Report Your First Item
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MyReports;


import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function ReviewClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const token = localStorage.getItem('access');

  const fetchClaims = () => {
    axios.get('/api/claims/received/', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(response => setClaims(response.data))
      .catch(err => {
        setError(
          err.response?.data?.detail ||
          'Unable to load received claims.'
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token) {
      setError('Please log in to review claims.');
      setLoading(false);
      return;
    }
    fetchClaims();
  }, []);

  const reviewClaim = async (claimId, status) => {
    setProcessingId(claimId);
    setError('');
    setMessage('');

    try {
      const response = await axios.patch(
        `/api/claims/${claimId}/review/`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setClaims(previous =>
        previous.map(claim =>
          claim.id === claimId ? response.data : claim
        )
      );

      setMessage(
        status === 'APPROVED'
          ? 'Claim approved successfully!'
          : 'Claim rejected successfully!'
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to review this claim.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const markReturned = async (claimId) => {
    setProcessingId(claimId);
    setError('');
    setMessage('');

    try {
      const response = await axios.patch(
        `/api/claims/${claimId}/return/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Backend returns the updated claim inside response.data.claim
      setClaims(previous =>
        previous.map(claim =>
          claim.id === claimId
            ? response.data.claim
            : claim
        )
      );

      setMessage(
        response.data.lost_item_updated
          ? 'Item returned successfully! The matching lost report was also updated.'
          : 'Found item returned, but no matching lost report was found.'
      );

    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to mark item as returned.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="container-fluid px-4 py-5">
      <h1 className="fw-bold">Review Claims</h1>

      <p className="text-secondary mb-4">
        Review claims submitted for the items you reported.
      </p>

      {loading && <p>Loading claims...</p>}
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && !error && claims.length === 0 && (
        <div className="text-center py-5">
          <h4>No claims received yet.</h4>
          <p className="text-secondary">
            Claims submitted for your found items will appear here.
          </p>
        </div>
      )}

      {!loading && claims.length > 0 && (
        <div className="row g-4">
          {claims.map(claim => (
            <div className="col-md-6 col-lg-4" key={claim.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5 className="fw-bold">{claim.item_name}</h5>

                  <p>
                    <strong>Claimed by:</strong> {claim.claimant_name}
                  </p>

                  <p>
                    <strong>Message:</strong> {claim.message}
                  </p>

                  <p>
                    <strong>Date:</strong>{' '}
                    {new Date(claim.created_at).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    <span className={`badge ${
                      claim.item_status === 'CLOSED'
                        ? 'bg-success'
                        : claim.status === 'APPROVED'
                          ? 'bg-success'
                          : claim.status === 'REJECTED'
                            ? 'bg-danger'
                            : 'bg-warning text-dark'
                    }`}>
                      {claim.item_status === 'CLOSED'
                        ? 'RETURNED'
                        : claim.status}
                    </span>
                  </p>

                  {claim.status === 'PENDING' && (
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-success flex-fill"
                        disabled={processingId !== null}
                        onClick={() => reviewClaim(claim.id, 'APPROVED')}
                      >
                        {processingId === claim.id
                          ? 'Processing...'
                          : 'Approve'}
                      </button>

                      <button
                        className="btn btn-outline-danger flex-fill"
                        disabled={processingId !== null}
                        onClick={() => reviewClaim(claim.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {claim.status === 'APPROVED' && (
                    <>
                      <Link
                        to={`/chat/${claim.id}`}
                        className="btn btn-primary w-100 mb-2"
                      >
                        Open Chat
                      </Link>

                      {claim.item_status === 'CLOSED' ? (
                        <button className="btn btn-success w-100" disabled>
                          Item Returned
                        </button>
                      ) : (
                        <button
                          className="btn btn-outline-success w-100"
                          disabled={processingId !== null}
                          onClick={() => markReturned(claim.id)}
                        >
                          {processingId === claim.id
                            ? 'Updating...'
                            : 'Mark as Returned'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewClaims;


import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function BrowseItems() {
  const [items, setItems] = useState([]);
  const [approvedClaims, setApprovedClaims] = useState({});
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedItem, setSelectedItem] = useState(null);
  const [claimMessage, setClaimMessage] = useState('');
  const [claimFeedback, setClaimFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [claimedIds, setClaimedIds] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('access');

      try {
        const itemResponse = await axios.get('/api/items/');

        // Hide items that have already been returned.
        setItems(
          itemResponse.data.filter(item => item.status !== 'CLOSED')
        );

        if (token) {
          const claimResponse = await axios.get('/api/claims/', {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          const approved = {};

          claimResponse.data.forEach(claim => {
            if (claim.status === 'APPROVED') {
              approved[claim.item] = claim.id;
            }
          });

          setApprovedClaims(approved);
        }
      } catch (err) {
        setError('Unable to load items. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      filter === 'ALL' || item.item_type === filter;

    return matchesSearch && matchesType;
  });

  const submitClaim = async (itemId) => {
    const token = localStorage.getItem('access');

    if (!token) {
      setClaimFeedback('Please log in before submitting a claim.');
      return;
    }

    if (!claimMessage.trim()) {
      setClaimFeedback('Please enter a message explaining your claim.');
      return;
    }

    setSubmitting(true);
    setClaimFeedback('');

    try {
      await axios.post(
        '/api/claims/',
        {
          item: itemId,
          message: claimMessage.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setClaimedIds(previous => [...previous, itemId]);
      setClaimMessage('');
      setSelectedItem(null);
      setClaimFeedback('Claim submitted successfully!');

    } catch (err) {
      setClaimFeedback(
        err.response?.data?.error ||
        'Unable to submit your claim. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid px-4 py-5">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="fw-bold">Browse Lost & Found Items</h1>
          <p className="text-secondary">
            Find belongings reported by students on campus.
          </p>
        </div>

        <Link to="/report" className="btn btn-primary">
          + Report an Item
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Search by item name, location or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-4">
          <select
            className="form-select"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="ALL">All Items</option>
            <option value="LOST">Lost Items</option>
            <option value="FOUND">Found Items</option>
          </select>
        </div>
      </div>

      {loading && <p>Loading items...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {claimFeedback && (
        <div className="alert alert-info">{claimFeedback}</div>
      )}

      {!loading && !error && (
        <>
          <p className="text-secondary">
            {filteredItems.length} item(s) found
          </p>

          <div className="row g-4">
            {filteredItems.map(item => (
              <div className="col-sm-6 col-lg-4 col-xl-3" key={item.id}>
                <div className="card shadow-sm h-100">

                  {item.image && (
                    <img
                      src={
                        item.image.startsWith('http')
                          ? item.image
                          : `http://127.0.0.1:8000${item.image}`
                      }
                      alt={item.name}
                      className="card-img-top"
                      style={{
                        height: '200px',
                        width: '100%',
                        objectFit: 'contain',
                        backgroundColor: '#f8f9fa'
                      }}
                      onError={e => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}

                  <div className="card-body">
                  <span className={`badge ${
  item.status === 'CLOSED'
    ? 'bg-success'
    : item.item_type === 'LOST'
      ? 'bg-danger'
      : 'bg-success'
}`}>
  {item.status === 'CLOSED'
    ? 'RETURNED'
    : item.item_type}
</span>

                    <h5 className="card-title mt-3">{item.name}</h5>
                    <p className="card-text">{item.description}</p>

                    <p className="mb-1">
                      <strong>Location:</strong> {item.location}
                    </p>

                    <p className="mb-1">
                      <strong>Date:</strong> {item.date}
                    </p>

                    <p className="mb-3">
                      <strong>Reported by:</strong> {item.reporter_name}
                    </p>

                    {item.item_type === 'FOUND' &&
                      item.status === 'OPEN' && (
                        claimedIds.includes(item.id) ? (
                          <button className="btn btn-success w-100" disabled>
                            Claim Submitted
                          </button>
                        ) : selectedItem === item.id ? (
                          <div>
                            <textarea
                              className="form-control mb-2"
                              rows="3"
                              placeholder="Explain why this item belongs to you..."
                              value={claimMessage}
                              onChange={e => setClaimMessage(e.target.value)}
                            />

                            <button
                              className="btn btn-primary w-100 mb-2"
                              onClick={() => submitClaim(item.id)}
                              disabled={submitting}
                            >
                              {submitting ? 'Submitting...' : 'Submit Claim'}
                            </button>

                            <button
                              className="btn btn-outline-secondary w-100"
                              onClick={() => {
                                setSelectedItem(null);
                                setClaimMessage('');
                                setClaimFeedback('');
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-outline-primary w-100"
                            onClick={() => {
                              setSelectedItem(item.id);
                              setClaimFeedback('');
                              setClaimMessage('');
                            }}
                          >
                            Claim Item
                          </button>
                        )
                      )}

                    {item.status === 'CLAIMED' && (
                      approvedClaims[item.id] ? (
                        <Link
                          to={`/chat/${approvedClaims[item.id]}`}
                          className="btn btn-success w-100"
                        >
                          Open Chat
                        </Link>
                      ) : (
                        <button
                          className="btn btn-secondary w-100"
                          disabled
                        >
                          Already Claimed
                        </button>
                      )
                    )}

                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <p className="text-center mt-5">
              No matching items found.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default BrowseItems;

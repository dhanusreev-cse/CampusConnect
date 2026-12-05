
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function ReportItem() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    location: '',
    date: '',
    item_type: 'LOST',
    image: null
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('access');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    axios.get('/api/items/categories/')
      .then(response => setCategories(response.data))
      .catch(() => setError('Could not load categories.'));
  }, [navigate, token]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null && value !== '') {
        data.append(key, value);
      }
    });

    try {
      await axios.post('/api/items/', data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setMessage('Your item has been reported successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);

    } catch (err) {
      const responseData = err.response?.data;
      setError(
        responseData
          ? JSON.stringify(responseData)
          : 'Unable to submit your report. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card shadow p-4">
            <h2 className="text-center mb-4">Report an Item</h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Item Type</label>
                <select
                  name="item_type"
                  className="form-select"
                  value={formData.item_type}
                  onChange={handleChange}
                >
                  <option value="LOST">Lost Item</option>
                  <option value="FOUND">Found Item</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Item Name</label>
                <input
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Category</label>
                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <small className="text-muted">
                    Add categories in Django Admin if none are available.
                  </small>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Location</label>
                <input
                  name="location"
                  className="form-control"
                  placeholder="Where was it lost or found?"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Upload Item Image</label>
                <input
                  type="file"
                  name="image"
                  className="form-control"
                  accept="image/*"
                  onChange={handleChange}
                />
              </div>

              {message && <p className="text-success">{message}</p>}
              {error && <p className="text-danger">{error}</p>}

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading || categories.length === 0}
              >
                {loading ? 'Submitting...' : 'Submit Report'}
              </button>
            </form>

            <Link to="/dashboard" className="text-center mt-3">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportItem;

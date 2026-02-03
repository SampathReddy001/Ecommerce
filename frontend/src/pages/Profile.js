import { useState, useEffect } from 'react';
import userService from '../services/userService';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Profile Page
 * ─────────────────────────────────────────────────────────
 * Displays and allows editing of user profile information.
 */
const Profile = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getProfile();
        setFormData({
          name: data.data.name,
          email: data.data.email,
          password: '',
        });
      } catch {
        setMessage({ type: 'danger', text: 'Failed to load profile' });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const updateData = { name: formData.name, email: formData.email };
      if (formData.password) updateData.password = formData.password;

      await userService.updateProfile(updateData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setFormData({ ...formData, password: '' });
    } catch (err) {
      setMessage({
        type: 'danger',
        text: err.response?.data?.message || 'Update failed',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <div
                  className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: 80, height: 80, fontSize: '2rem' }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <h4>My Profile</h4>
                <span className="badge bg-secondary">{user?.role}</span>
              </div>

              {message.text && (
                <Message
                  variant={message.type}
                  onClose={() => setMessage({ type: '', text: '' })}
                >
                  {message.text}
                </Message>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    New Password{' '}
                    <span className="text-muted">(leave blank to keep current)</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    placeholder="Min. 6 characters"
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={saving}>
                  {saving && <span className="spinner-border spinner-border-sm me-2"></span>}
                  Update Profile
                </button>
              </form>

              <p className="text-muted small text-center mt-3 mb-0">
                Member since {new Date(user?.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

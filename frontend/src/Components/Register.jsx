import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from './Axios';

export default function Register() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', mobile: '', email: '',
    street: '', city: '', state: '', country: '',
    loginId: '', password: ''
  });
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value.trimStart() });

  // Countdown timer
  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timer]);

  // Step 1: Send OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setAlert(null);
    setSaving(true);
    try {
      const { data } = await api.post('/send-otp', form);
      if (data.success) {
        setOtpStep(true);
        setAlert({
          type: 'success',
          msg: data.message + ` (Mobile OTP: ${data.mobileOtp})`
        });
        console.log("Mobile OTP (from backend):", data.mobileOtp);
        setTimer(120); // 2 mins countdown
      } else {
        setAlert({ type: 'danger', msg: data.message });
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message;
      setAlert({ type: 'danger', msg });
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAlert(null);
    setSaving(true);
    try {
      const { data } = await api.post('/verify-otp', {
        email: form.email,
        emailOtp,
        mobileOtp
      });
      if (data.success) {
        const auth = {
          email: data.user.email,
          firstName: data.user.firstName,
          lastName: data.user.lastName
        };
        sessionStorage.setItem('authUser', JSON.stringify(auth));
        navigate('/live-users');
      } else {
        setAlert({ type: 'danger', msg: data.message });
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message;
      setAlert({ type: 'danger', msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-light min-vh-100">
      <div className="container py-4">
        <h3 className="mb-3">Register User</h3>
        <div id="alert" className="mb-3">
          {alert && (
            <div className={`alert alert-${alert.type}`} role="alert">
              {alert.msg}
            </div>
          )}
        </div>

        {!otpStep ? (
          <form className="card p-3" onSubmit={handleSendOtp}>
            <div className="row g-2">
              {Object.keys(form).map((key) => (
                <div className="col-md-6" key={key}>
                  <label className="form-label">
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </label>
                  <input
                    name={key}
                    type={key === 'password' ? 'password' : 'text'}
                    className="form-control"
                    required
                    onChange={handleChange}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3">
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Sending OTP…' : 'Register & Send OTPs'}
              </button>
              <Link to="/login" className="btn btn-link">
                Already have an account? Login
              </Link>

                        <button className="btn btn-danger">
            <Link to="/live-users" className="text-white text-decoration-none">
                View All Users
            </Link>
            </button>

            </div>
          </form>
        ) : (
          <form className="card p-3" onSubmit={handleVerifyOtp}>
            <label className="form-label">
              Enter Email OTP (sent to {form.email})
            </label>
            <input
              className="form-control mb-2"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
              required
            />

            <label className="form-label">
              Enter Mobile OTP (shown Top {form.mobile})
            </label>
            <input
              className="form-control mb-2"
              value={mobileOtp}
              onChange={(e) => setMobileOtp(e.target.value)}
              required
            />

            <button
              className="btn btn-success me-2"
              disabled={saving || timer === 0}
            >
              {saving ? 'Verifying…' : 'Verify OTPs'}
            </button>

            {timer > 0 ? (
              <span className="text-muted"> OTP expires in {timer}s</span>
            ) : (
              <button
                type="button"
                className="btn btn-warning"
                onClick={handleSendOtp}
              >
                Resend OTPs
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

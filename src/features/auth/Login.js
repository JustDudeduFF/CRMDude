import React, { useEffect, useState } from 'react';
import Animationlogin from './Animationlogin';
import { useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import logo from "../../assets/branding/crm-dude-logo.png";
import { Phone, LockKeyhole, ArrowRight, LoaderCircle } from 'lucide-react';
import './LoginPage.css';
import { API } from '../../services/FirebaseConfig';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (localStorage.getItem('contact')) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const contactChange = (event) => setContact(event.target.value);
  const passwordChange = (event) => setPassword(event.target.value);

  const handleClick = async () => {
    if (loading) return;
    if (contact === '') {
      toast.error('Enter Contact No.');
      return;
    }
    setLoading(true);
    try {
      const res = await API.post(`/auth/login`, {
        phone: contact,
        password
      });

      const data = await res.data;
      setLoading(false);
      if (res.status === 200) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('contact', contact);
        localStorage.setItem('empid', data.user.id);
        localStorage.setItem('Name', data.user.name);
        localStorage.setItem('Designation', data.user.role);
        localStorage.setItem('partnerId', data.user.partnerId);

        // Trigger permission refresh event
        setTimeout(() => {
          window.dispatchEvent(new Event('permissionRefresh'));
          navigate('/dashboard');
        }, 100);
      } else {
        toast.error(data.message || 'Invalid Credentials');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.message || 'Error connecting to server');
    }
  };

  return (
    <main className="crm-login-page">
      <div className="crm-login-motion" aria-hidden="true"><Animationlogin /></div>
      <div className="crm-login-wash" aria-hidden="true" />

      <header className="crm-login-brand">
        <img src={logo} alt="" />
        <span>CRM Dude</span>
      </header>

      <div className="crm-login-layout">
        <section className="crm-login-intro" aria-labelledby="login-welcome">
          <span className="crm-login-line" aria-hidden="true" />
          <h1 id="login-welcome">Welcome to<br />CRM Dude.</h1>
          <p>Sign in to manage customers, subscriptions, and daily operations.</p>
        </section>

        <section className="crm-login-card" aria-labelledby="login-title">
          <header>
            <h2 id="login-title">Sign in</h2>
            <p>Enter your account details to continue.</p>
          </header>

          <form onSubmit={event => { event.preventDefault(); handleClick(); }} aria-busy={loading}>
            <label htmlFor="login-contact">Contact number</label>
            <div className="crm-login-input">
              <Phone size={18} aria-hidden="true" />
              <input
                id="login-contact"
                name="contact"
                type="tel"
                autoComplete="username"
                inputMode="tel"
                value={contact}
                onChange={contactChange}
                placeholder="Enter contact number"
                disabled={loading}
              />
            </div>

            <label htmlFor="login-password">Password</label>
            <div className="crm-login-input">
              <LockKeyhole size={18} aria-hidden="true" />
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={passwordChange}
                placeholder="Enter password"
                disabled={loading}
              />
            </div>

            <button type="submit" className="crm-login-submit" disabled={loading}>
              {loading ? <><LoaderCircle size={18} className="crm-login-spinner" aria-hidden="true" /><span role="status">Signing in…</span></> : <><span>Sign in</span><ArrowRight size={18} aria-hidden="true" /></>}
            </button>
          </form>
        </section>
      </div>

      <footer className="crm-login-footer">
        <span>© {new Date().getFullYear()} CRM Dude</span>
        <span>Your Imagination Our Creation</span>
      </footer>
    </main>
  );
}

// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import api from '../api/axios';
// import { useAuth } from '../context/AuthContext';

// export default function AuthPage() {
//   const [isRegister, setIsRegister] = useState(false);
//   const [fullName, setFullName] = useState('');
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);

//   const { loginSession } = useAuth();
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);

//     try {
//       const endpoint = isRegister ? '/auth/register' : '/auth/login';
//       const payload = isRegister
//         ? { fullName, phoneNumber, password }
//         : { phoneNumber, password };

//       const { data } = await api.post(endpoint, payload);
//       loginSession(data.token, data.user);
//       navigate('/dashboard');
//     } catch (err) {
//       setError(err.response?.data?.message || 'Something went wrong');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-wrapper">
//       <div className="auth-left">
//         <h1>SplitMoney</h1>
//         <p style={{ fontSize: '18px', opacity: 0.95 }}>
//           Split shared expenses fairly with friends and groups, calculate balances
//           automatically, and settle via Cash, UPI, or QR.
//         </p>
//       </div>

//       <div className="auth-right">
//         <div className="card auth-box">
//           <h2 style={{ marginBottom: '6px' }}>
//             {isRegister ? 'Create Account' : 'Welcome Back'}
//           </h2>
//           <p className="muted" style={{ marginBottom: '20px' }}>
//             {isRegister
//               ? 'Register with your phone number to start splitting'
//               : 'Login with your phone number and password'}
//           </p>

//           {error && <div className="error-msg">{error}</div>}

//           <form onSubmit={handleSubmit}>
//             {isRegister && (
//               <div className="form-group">
//                 <label>Full Name</label>
//                 <input
//                   type="text"
//                   className="input"
//                   placeholder="User name"
//                   value={fullName}
//                   onChange={(e) => setFullName(e.target.value)}
//                   required
//                 />
//               </div>
//             )}

//             <div className="form-group">
//               <label>Phone Number</label>
//               <input
//                 type="text"
//                 className="input"
//                 placeholder="phone number"
//                 value={phoneNumber}
//                 onChange={(e) => setPhoneNumber(e.target.value)}
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label>Password</label>
//               <input
//                 type="password"
//                 className="input"
//                 placeholder="••••••••"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//               />
//             </div>

//             <button
//               type="submit"
//               className="btn btn-primary"
//               style={{ width: '100%', padding: '12px' }}
//               disabled={loading}
//             >
//               {loading
//                 ? 'Please wait...'
//                 : isRegister
//                 ? 'Register'
//                 : 'Login'}
//             </button>
//           </form>

//           <p className="muted" style={{ marginTop: '18px', textAlign: 'center' }}>
//             {isRegister ? 'Already have an account? ' : "Don't have an account? "}
//             <button
//               type="button"
//               onClick={() => {
//                 setIsRegister(!isRegister);
//                 setError('');
//               }}
//               style={{
//                 background: 'none',
//                 border: 'none',
//                 color: 'var(--primary-dark)',
//                 fontWeight: 600,
//                 cursor: 'pointer'
//               }}
//             >
//               {isRegister ? 'Login here' : 'Create an account'}
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const INDIAN_STATES = [
  'Gujarat',
  'Maharashtra',
  'Rajasthan',
  'Delhi',
  'Karnataka',
  'Tamil Nadu',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Punjab',
  'West Bengal',
  'Other'
];

const EDUCATION_OPTIONS = [
  'High School / SSC',
  'Higher Secondary / HSC',
  'Diploma',
  'Bachelor’s Degree (BCA / B.Com / B.Sc / B.Tech)',
  'Master’s Degree (MCA / M.Com / M.Sc / M.Tech)',
  'Other'
];

const LANGUAGES = [
  'Gujarati',
  'Hindi',
  'English',
  'Marathi',
  'Tamil',
  'Telugu',
  'Bengali',
  'Punjabi'
];

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(true);

  // Register fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [state, setState] = useState('Gujarat');
  const [education, setEducation] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('Gujarati');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isRegister) {
        const registerPayload = {
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          mobileNumber: phoneNumber.trim(),
          dateOfBirth,
          state,
          education: education.trim(),
          preferredLanguage,
          password
        };

        const { data } = await api.post('/auth/register', registerPayload);

        if (data.token && data.user) {
          loginSession(data.token, data.user);
          navigate('/dashboard');
        } else {
          setSuccessMsg(data.message || 'Registration successful! Please login.');
          setIsRegister(false);
        }
      } else {
        const loginPayload = {
          phoneNumber: phoneNumber.trim(),
          email: phoneNumber.includes('@') ? phoneNumber.trim() : undefined,
          password
        };

        const { data } = await api.post('/auth/login', loginPayload);
        loginSession(data.token, data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      const backendMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        `Error ${err.response?.status || ''}: Please check all fields.`;
      setError(backendMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-left">
        <h1>SplitMoney</h1>
        <p style={{ fontSize: '18px', opacity: 0.95 }}>
          Split shared expenses fairly with friends and groups, track balances
          clearly, and settle via Cash, UPI, or QR.
        </p>
      </div>

      <div className="auth-right">
        <div className="card auth-box-wide">
          <h2 style={{ marginBottom: '6px' }}>
            {isRegister ? 'Create New Account' : 'Welcome Back'}
          </h2>
          <p className="muted" style={{ marginBottom: '20px' }}>
            {isRegister
              ? 'Please fill in all the required details to register'
              : 'Login with your mobile number and password'}
          </p>

          {error && <div className="error-msg">{error}</div>}
          {successMsg && <div className="success-msg">{successMsg}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister ? (
              <div className="form-grid">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    className="input"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>State *</label>
                  <select
                    className="input"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Education *</label>
                  <select
                    className="input"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    required
                  >
                    <option value="">Select education</option>
                    {EDUCATION_OPTIONS.map((edu) => (
                      <option key={edu} value={edu}>
                        {edu}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Preferred Language *</label>
                  <select
                    className="input"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    required
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    className="input"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    className="input"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '6px' }}
              disabled={loading}
            >
              {loading
                ? 'Submitting...'
                : isRegister
                ? 'Register Account'
                : 'Login'}
            </button>
          </form>

          <p className="muted" style={{ marginTop: '18px', textAlign: 'center' }}>
            {isRegister ? 'Already registered? ' : 'New to SplitMoney? '}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccessMsg('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary-dark)',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {isRegister ? 'Login here' : 'Register here'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
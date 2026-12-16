import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ youOwe: 0, youAreOwed: 0 });
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [balRes, grpRes] = await Promise.all([
          api.get('/expenses/balance-summary'),
          api.get('/groups')
        ]);
        setSummary(balRes.data);
        setGroups(grpRes.data.groups || []);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      }
    };
    loadDashboard();
  }, []);

  return (
    <>
      <Navbar />
      <main className="container">
        <section className="welcome-banner">
          <div>
            <h2>Welcome back, {user?.fullName || 'User'}!</h2>
            <p className="muted">
              Track, split, and settle group expenses effortlessly.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/groups" className="btn btn-primary">
              + Add Expense
            </Link>
            <Link to="/groups" className="btn btn-outline">
              Settle Up
            </Link>
          </div>
        </section>

        <section className="summary-grid">
          <div className="card">
            <span className="muted" style={{ fontWeight: 600 }}>
              YOU OWE
            </span>
            <div className="amount-owe">₹{Number(summary.youOwe || 0).toLocaleString()}</div>
            <p className="muted">Pending amount to pay</p>
          </div>

          <div className="card">
            <span className="muted" style={{ fontWeight: 600 }}>
              YOU ARE OWED
            </span>
            <div className="amount-owed">
              ₹{Number(summary.youAreOwed || 0).toLocaleString()}
            </div>
            <p className="muted">Pending amount to receive</p>
          </div>
        </section>

        <section className="two-col-grid">
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}
            >
              <h3>My Groups</h3>
              <Link to="/groups" className="btn btn-outline" style={{ padding: '6px 12px' }}>
                + Create Group
              </Link>
            </div>

            {groups.length === 0 ? (
              <p className="muted" style={{ padding: '16px 0' }}>
                No groups yet. Create a group to start splitting bills.
              </p>
            ) : (
              groups.map((grp) => (
                <div key={grp._id} className="list-item">
                  <div>
                    <strong>{grp.groupName}</strong>
                    <div className="muted">Active Group</div>
                  </div>
                  <Link to={`/groups/${grp._id}`} className="btn btn-outline">
                    Open
                  </Link>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '12px' }}>Recent Activity</h3>
            <div className="list-item">
              <div>
                <strong>Expense & Settlement Tracking</strong>
                <div className="muted">
                  All group expenses and Cash/UPI/QR settlements sync automatically.
                </div>
              </div>
              <span className="text-green">Live</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
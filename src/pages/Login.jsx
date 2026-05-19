import { useState } from 'react';
import { UserPlus, Trash2, Dumbbell, Users, ArrowLeft, Check, X, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createUser, deleteUser, getUsers } from '../utils/storage';

function timeAgo(iso) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function Login() {
  const { users, login, refreshUsers } = useAuth();
  const [view, setView] = useState('select'); // 'select' or 'manage'
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function handleAdd() {
    if (!newName.trim()) return;
    setError('');
    const user = await createUser(newName.trim());
    if (user.error) { setError(user.error); return; }
    const updated = await getUsers();
    refreshUsers(updated);
    setNewName('');
    setShowAdd(false);
  }

  async function handleDelete(id) {
    setError('');
    setDeletingId(id);
    setTimeout(async () => {
      const result = await deleteUser(id);
      if (result.error) { setError(result.error); setConfirmDelete(null); setDeletingId(null); return; }
      refreshUsers(result);
      setConfirmDelete(null);
      setDeletingId(null);
    }, 280);
  }

  function switchView(next) {
    setView(next);
    setShowAdd(false);
    setError('');
    setConfirmDelete(null);
    setNewName('');
  }

  if (view === 'manage') {
    return (
      <div className="login-page">
        <div className="login-card manage-card">
          <div className="manage-top">
            <button className="back-btn" onClick={() => switchView('select')} aria-label="Back">
              <ArrowLeft size={18} />
            </button>
            <div className="manage-title">
              <h1>User Management</h1>
              <p>{users.length} {users.length === 1 ? 'user' : 'users'} registered</p>
            </div>
          </div>

          <div className="user-mgmt-list">
            {users.map((user, i) => (
              <div
                key={user.id}
                className={`user-mgmt-row ${deletingId === user.id ? 'deleting' : ''} ${confirmDelete === user.id ? 'confirming' : ''}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="umr-num">{i + 1}</div>
                <div className="umr-info">
                  <span className="umr-name">{user.name}</span>
                  <span className="umr-meta">Joined {timeAgo(user.createdAt)}</span>
                </div>
                {users.length > 1 && (
                  <button
                    className="umr-delete-btn"
                    onClick={() => setConfirmDelete(user.id)}
                    title="Delete user"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
                {confirmDelete === user.id && (
                  <div className="umr-confirm-overlay">
                    <span className="umr-confirm-text">Delete <strong>{user.name}</strong>?</span>
                    <div className="umr-confirm-actions">
                      <button className="umr-no" onClick={() => setConfirmDelete(null)} aria-label="Cancel">
                        <X size={14} />
                      </button>
                      <button className="umr-yes" onClick={() => handleDelete(user.id)} aria-label="Confirm delete">
                        <Check size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {error && <p className="login-error">{error}</p>}

          {!showAdd ? (
            <button className="add-user-btn" onClick={() => setShowAdd(true)}>
              <UserPlus size={16} />
              <span>Add New User</span>
            </button>
          ) : (
            <div className="add-user-form anim-slide-down">
              <input
                type="text"
                placeholder="Enter user name..."
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                autoFocus
                maxLength={20}
              />
              <div className="add-user-actions">
                <button className="aua-cancel" onClick={() => { setShowAdd(false); setNewName(''); setError(''); }}>
                  <X size={14} /> Cancel
                </button>
                <button className="aua-save" onClick={handleAdd} disabled={!newName.trim()}>
                  <Check size={14} /> Create
                </button>
              </div>
            </div>
          )}

          {users.length <= 1 && (
            <p className="manage-hint">At least one user must exist. Add another user before deleting.</p>
          )}
        </div>
      </div>
    );
  }

  // SELECT VIEW
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo anim-pop"><Dumbbell size={32} /></div>
          <h1 className="anim-fade-up">Fitness Tracker</h1>
          <p className="login-tagline anim-fade-up delay-1">Your personal fitness & nutrition companion</p>
          <p className="login-subtitle anim-fade-up delay-2">Select your profile to continue</p>
        </div>

        <div className="user-list">
          {users.map((user, i) => (
            <button
              key={user.id}
              className="user-select"
              onClick={() => login(user)}
              style={{ animationDelay: `${100 + i * 80}ms` }}
            >
              <span className="user-select-icon"><User size={16} /></span>
              <span className="user-name">{user.name}</span>
            </button>
          ))}
        </div>

        <button className="manage-users-btn anim-fade-up delay-3" onClick={() => switchView('manage')}>
          <Users size={16} />
          <span>Manage Users</span>
        </button>
      </div>
    </div>
  );
}

export default Login;

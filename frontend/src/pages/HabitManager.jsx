import { useState, useEffect } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../services/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const FREQUENCIES = ['daily', 'weekly', 'weekdays', 'weekends'];

const emptyForm = { title: '', description: '', frequency: 'daily', startDate: '' };

export default function HabitManager() {
  const [habits, setHabits] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const res = await getHabits();
      setHabits(res.data);
    } catch {
      toast.error('Failed to load habits');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingHabit(null);
    setForm({ ...emptyForm, startDate: new Date().toISOString().split('T')[0] });
    setShowModal(true);
  };

  const openEdit = (habit) => {
    setEditingHabit(habit);
    setForm({
      title: habit.title,
      description: habit.description || '',
      frequency: habit.frequency || 'daily',
      startDate: habit.startDate || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      if (editingHabit) {
        const res = await updateHabit(editingHabit.id, form);
        setHabits(prev => prev.map(h => h.id === editingHabit.id ? res.data : h));
        toast.success('Habit updated! ✏️');
      } else {
        const res = await createHabit(form);
        setHabits(prev => [...prev, res.data]);
        toast.success('Habit created! 🌱');
      }
      setShowModal(false);
    } catch {
      toast.error('Failed to save habit');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await deleteHabit(id);
      setHabits(prev => prev.filter(h => h.id !== id));
      toast.success('Habit deleted');
    } catch {
      toast.error('Failed to delete habit');
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <h1>Habit Manager</h1>
          <button className="btn-primary" onClick={openCreate}>+ New Habit</button>
        </div>

        {loading ? (
          <div className="loading-screen"><div className="loading-spinner" /></div>
        ) : habits.length === 0 ? (
          <div className="empty-state large">
            <div className="empty-icon">🌱</div>
            <h3>No habits yet</h3>
            <p>Create your first habit and start building streaks!</p>
            <button className="btn-primary" onClick={openCreate}>Create Habit</button>
          </div>
        ) : (
          <div className="habits-grid">
            {habits.map(habit => (
              <div key={habit.id} className="habit-manage-card glass">
                <div className="habit-manage-header">
                  <h3>{habit.title}</h3>
                  <div className="habit-actions">
                    <button className="btn-icon" onClick={() => openEdit(habit)} title="Edit">✏️</button>
                    <button className="btn-icon danger" onClick={() => handleDelete(habit.id)} title="Delete">🗑️</button>
                  </div>
                </div>
                {habit.description && <p className="habit-desc">{habit.description}</p>}
                <div className="habit-meta">
                  <span className="tag">{habit.frequency}</span>
                  {habit.startDate && <span className="tag">Started {habit.startDate}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal glass" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingHabit ? 'Edit Habit' : 'New Habit'}</h2>
                <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Morning Run"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    placeholder="Optional details..."
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label>Frequency</label>
                  <select
                    value={form.frequency}
                    onChange={e => setForm({ ...form, frequency: e.target.value })}
                  >
                    {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? <span className="spinner" /> : (editingHabit ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

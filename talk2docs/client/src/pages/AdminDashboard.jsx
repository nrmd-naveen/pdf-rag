import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../lib/utils';
import Toast from '../components/Toast';

const AdminDashboard = () => {
  const [allDocuments, setAllDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: '' });
  const [editingDocId, setEditingDocId] = useState(null);
  const [newTitle, setNewTitle] = useState('');

  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const logoutHandler = useCallback(() => {
    localStorage.removeItem('userInfo');
    navigate('/admin/login', { state: { message: 'Logged out successfully.', type: 'warning' } });
  }, [navigate]);

  const fetchAllDocuments = useCallback(async () => {
    if (!userInfo || userInfo.role !== 'admin') {
      logoutHandler();
      return;
    }
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const response = await axios.get(`${BASE_URL}/api/documents`, config);
      setAllDocuments(response.data);
    } catch (err) {
      setToast({ message: 'Failed to fetch documents.', type: 'error' });
      if (err.response?.status === 401) {
        logoutHandler();
      }
    } finally {
      setLoading(false);
    }
  }, [userInfo, logoutHandler]);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      logoutHandler();
      return;
    }
    fetchAllDocuments();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this document?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.delete(`${BASE_URL}/api/documents/${id}`, config);
        setAllDocuments(allDocuments.filter(doc => doc._id !== id));
        setToast({ message: 'Document deleted successfully.', type: 'success' });
      } catch (err) {
        setToast({ message: 'Failed to delete document.', type: 'error' });
      }
    }
  };

  const handleEdit = (doc) => {
    setEditingDocId(doc._id);
    setNewTitle(doc.title);
  };

  const handleCancelEdit = () => {
    setEditingDocId(null);
    setNewTitle('');
  };

  const handleSaveTitle = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      // Note: This endpoint needs to be created on the backend.
      await axios.put(`${BASE_URL}/api/documents/${id}`, { title: newTitle }, config);
      setAllDocuments(allDocuments.map(doc => doc._id === id ? { ...doc, title: newTitle } : doc));
      setToast({ message: 'Title updated successfully.', type: 'success' });
      handleCancelEdit();
    } catch (err) {
      setToast({ message: 'Failed to update title.', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-800">
      <div className="container mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-neutral-100">Admin Dashboard</h1>
          <button onClick={logoutHandler} className="border border-red-500 bg-red-700/20 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300">Logout</button>
        </div>

        {toast.message && <Toast message={toast.message} type={toast.type} onClear={() => setToast({ message: '', type: '' })} />}

        <div className="bg-neutral-800/60 rounded-[24px] shadow-2xl border border-neutral-700 p-6">
          <h2 className="text-2xl font-semibold mb-4 text-neutral-200">All Documents ({allDocuments.length})</h2>
          {loading ? (
            <p className="text-neutral-400">Loading documents...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-neutral-700">
                  <tr>
                    <th className="p-4">Title</th>
                    <th className="p-4">Owner</th>
                    <th className="p-4">Tags</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allDocuments.map(doc => (
                    <tr key={doc._id} className="border-b border-neutral-800 hover:bg-neutral-700/50">
                      <td className="p-4">
                        {editingDocId === doc._id ? (
                          <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="bg-neutral-900 border border-neutral-600 rounded-md px-2 py-1 w-full"
                          />
                        ) : (
                          doc.title
                        )}
                      </td>
                      <td className="p-4 text-neutral-400">{doc.createdBy.email}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {doc.tags.map(tag => <span key={tag} className="bg-neutral-700 text-neutral-300 text-xs font-semibold px-2 py-1 rounded-full">{tag}</span>)}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {editingDocId === doc._id ? (
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => handleSaveTitle(doc._id)} className="text-green-400 hover:text-green-300">Save</button>
                            <button onClick={handleCancelEdit} className="text-neutral-400 hover:text-white">Cancel</button>
                          </div>
                        ) : (
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => handleEdit(doc)} className="text-sky-400 hover:text-sky-300">Edit</button>
                            <button onClick={() => handleDelete(doc._id)} className="text-red-500 hover:text-red-400">Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
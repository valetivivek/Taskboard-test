import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Users, UserPlus, FolderOpen, X } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Button from '../components/Button';

const Workspaces = () => {
    const [workspaces, setWorkspaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [createLoading, setCreateLoading] = useState(false);
    const [joinLoading, setJoinLoading] = useState(false);

    const navigate = useNavigate();
    const { success, error: showError } = useToast();

    useEffect(() => {
        fetchWorkspaces();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Close modals on Escape
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                setShowCreateModal(false);
                setShowJoinModal(false);
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, []);

    const fetchWorkspaces = async () => {
        try {
            const { data } = await api.get('/api/workspaces');
            setWorkspaces(data);
        } catch (err) {
            showError('Failed to load workspaces');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateWorkspace = async (e) => {
        e.preventDefault();
        if (!newWorkspaceName.trim()) return;
        
        setCreateLoading(true);
        try {
            const { data } = await api.post('/api/workspaces', { name: newWorkspaceName.trim() });
            setWorkspaces([data, ...workspaces]);
            setShowCreateModal(false);
            setNewWorkspaceName('');
            success('Workspace created successfully');
            navigate(`/workspace/${data._id}`);
        } catch (err) {
            showError(err.response?.data?.message || 'Failed to create workspace');
        } finally {
            setCreateLoading(false);
        }
    };

    const handleJoinWorkspace = async (e) => {
        e.preventDefault();
        if (!inviteCode.trim()) return;

        setJoinLoading(true);
        try {
            const { data } = await api.post(`/api/workspaces/join/${inviteCode.trim().toUpperCase()}`);
            success('Successfully joined workspace');
            setShowJoinModal(false);
            setInviteCode('');
            navigate(`/workspace/${data._id}`);
        } catch (err) {
            showError(err.response?.data?.message || 'Invalid invite code');
        } finally {
            setJoinLoading(false);
        }
    };

    const styles = {
        container: {
            maxWidth: '900px',
            margin: '0 auto',
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-8)',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
        },
        title: {
            margin: 0,
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-xl)',
            fontWeight: 'var(--font-weight-bold)',
        },
        actions: {
            display: 'flex',
            gap: 'var(--space-3)',
        },
        grid: {
            display: 'grid',
            gap: 'var(--space-4)',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        },
        card: {
            padding: 'var(--space-6)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            transition: 'all var(--transition-fast)',
            cursor: 'pointer',
            textDecoration: 'none',
            display: 'block',
        },
        cardTitle: {
            margin: '0 0 var(--space-2) 0',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-md)',
            fontWeight: 'var(--font-weight-semibold)',
        },
        cardMeta: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
        },
        emptyState: {
            textAlign: 'center',
            padding: 'var(--space-12) var(--space-6)',
            backgroundColor: 'var(--color-surface)',
            border: '2px dashed var(--color-border)',
            borderRadius: 'var(--radius-md)',
        },
        emptyIcon: {
            width: '64px',
            height: '64px',
            margin: '0 auto var(--space-4)',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-background)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-tertiary)',
        },
        emptyTitle: {
            margin: '0 0 var(--space-2) 0',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-md)',
            fontWeight: 'var(--font-weight-semibold)',
        },
        emptyText: {
            margin: '0 0 var(--space-6) 0',
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
        },
        modalOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--color-overlay)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 'var(--z-modal)',
        },
        modal: {
            backgroundColor: 'var(--color-surface)',
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            width: '100%',
            maxWidth: '420px',
            margin: 'var(--space-4)',
        },
        modalHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-4)',
        },
        modalTitle: {
            margin: 0,
            fontSize: 'var(--font-size-lg)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-primary)',
        },
        closeButton: {
            padding: 'var(--space-1)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
        },
        input: {
            width: '100%',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-base)',
            marginBottom: 'var(--space-4)',
        },
        modalActions: {
            display: 'flex',
            gap: 'var(--space-3)',
            justifyContent: 'flex-end',
        },
        loadingContainer: {
            textAlign: 'center',
            padding: 'var(--space-12)',
            color: 'var(--color-text-secondary)',
        },
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <p>Loading workspaces...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Your Workspaces</h1>
                <div style={styles.actions}>
                    <Button
                        variant="outline"
                        onClick={() => setShowJoinModal(true)}
                        icon={UserPlus}
                    >
                        Join Workspace
                    </Button>
                    <Button
                        variant="primary"
                        onClick={() => setShowCreateModal(true)}
                        icon={Plus}
                    >
                        Create Workspace
                    </Button>
                </div>
            </div>

            {workspaces.length === 0 ? (
                <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>
                        <FolderOpen size={32} />
                    </div>
                    <h3 style={styles.emptyTitle}>No workspaces yet</h3>
                    <p style={styles.emptyText}>
                        Create a workspace to start organizing your projects, or join an existing one with an invite code.
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
                        <Button variant="outline" onClick={() => setShowJoinModal(true)} icon={UserPlus}>
                            Join Workspace
                        </Button>
                        <Button variant="primary" onClick={() => setShowCreateModal(true)} icon={Plus}>
                            Create Workspace
                        </Button>
                    </div>
                </div>
            ) : (
                <div style={styles.grid}>
                    {workspaces.map((workspace) => (
                        <Link
                            key={workspace._id}
                            to={`/workspace/${workspace._id}`}
                            style={styles.card}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <h3 style={styles.cardTitle}>{workspace.name}</h3>
                            <div style={styles.cardMeta}>
                                <Users size={16} />
                                <span>{workspace.members.length} member{workspace.members.length !== 1 ? 's' : ''}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Workspace Modal */}
            {showCreateModal && (
                <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Create Workspace</h2>
                            <button
                                style={styles.closeButton}
                                onClick={() => setShowCreateModal(false)}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateWorkspace}>
                            <input
                                type="text"
                                value={newWorkspaceName}
                                onChange={(e) => setNewWorkspaceName(e.target.value)}
                                placeholder="Workspace name"
                                required
                                autoFocus
                                style={styles.input}
                                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                            />
                            <div style={styles.modalActions}>
                                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" loading={createLoading}>
                                    Create
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Join Workspace Modal */}
            {showJoinModal && (
                <div style={styles.modalOverlay} onClick={() => setShowJoinModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Join Workspace</h2>
                            <button
                                style={styles.closeButton}
                                onClick={() => setShowJoinModal(false)}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <p style={{ 
                            margin: '0 0 var(--space-4) 0', 
                            fontSize: 'var(--font-size-sm)', 
                            color: 'var(--color-text-secondary)' 
                        }}>
                            Enter the invite code shared by your team to join their workspace.
                        </p>
                        <form onSubmit={handleJoinWorkspace}>
                            <input
                                type="text"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                placeholder="Enter invite code (e.g., ABC123)"
                                required
                                autoFocus
                                style={{
                                    ...styles.input,
                                    textAlign: 'center',
                                    letterSpacing: '2px',
                                    textTransform: 'uppercase',
                                    fontSize: 'var(--font-size-lg)',
                                }}
                                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                            />
                            <div style={styles.modalActions}>
                                <Button variant="outline" onClick={() => setShowJoinModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" loading={joinLoading}>
                                    Join
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Workspaces;

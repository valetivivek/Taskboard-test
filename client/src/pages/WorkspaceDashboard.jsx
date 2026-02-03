import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Copy, Check, Plus, Layout, X } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Button from '../components/Button';
import Breadcrumb from '../components/Breadcrumb';

const WorkspaceDashboard = () => {
    const { id } = useParams();
    const [workspace, setWorkspace] = useState(null);
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [inviteCopied, setInviteCopied] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newBoardName, setNewBoardName] = useState('');
    const [createLoading, setCreateLoading] = useState(false);

    const navigate = useNavigate();
    const { success, error: showError } = useToast();

    useEffect(() => {
        fetchWorkspace();
        fetchBoards();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // Close modal on Escape
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                setShowCreateModal(false);
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, []);

    const fetchWorkspace = async () => {
        try {
            const { data } = await api.get(`/api/workspaces/${id}`);
            setWorkspace(data);
        } catch {
            showError('Failed to load workspace');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const fetchBoards = async () => {
        try {
            const { data } = await api.get(`/api/boards/workspace/${id}`);
            setBoards(data);
        } catch {
            // Silently fail - boards list will be empty
        }
    };

    const createBoard = async (e) => {
        e.preventDefault();
        if (!newBoardName.trim()) return;

        setCreateLoading(true);
        try {
            const { data } = await api.post('/api/boards', {
                workspaceId: id,
                name: newBoardName.trim()
            });
            setBoards([data, ...boards]);
            setShowCreateModal(false);
            setNewBoardName('');
            success('Board created successfully');
            navigate(`/board/${data._id}`);
        } catch (err) {
            showError(err.response?.data?.message || 'Failed to create board');
        } finally {
            setCreateLoading(false);
        }
    };

    const copyInviteLink = () => {
        const link = `${window.location.origin}/join/${workspace.inviteCode}`;
        navigator.clipboard.writeText(link);
        setInviteCopied(true);
        success('Invite link copied to clipboard');
        setTimeout(() => setInviteCopied(false), 2000);
    };

    const styles = {
        container: {
            display: 'flex',
            height: 'calc(100vh - 140px)',
            gap: 'var(--space-6)',
        },
        main: {
            flex: 1,
            overflow: 'auto',
        },
        header: {
            marginBottom: 'var(--space-6)',
        },
        titleRow: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
        },
        title: {
            margin: '0 0 var(--space-2) 0',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-xl)',
            fontWeight: 'var(--font-weight-bold)',
        },
        description: {
            margin: 0,
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
        },
        grid: {
            display: 'grid',
            gap: 'var(--space-4)',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        },
        boardCard: {
            padding: 'var(--space-5)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
        },
        boardTitle: {
            margin: '0 0 var(--space-2) 0',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-base)',
            fontWeight: 'var(--font-weight-semibold)',
        },
        boardMeta: {
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
        },
        emptyState: {
            padding: 'var(--space-10)',
            backgroundColor: 'var(--color-background)',
            border: '2px dashed var(--color-border)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
        },
        emptyIcon: {
            width: '56px',
            height: '56px',
            margin: '0 auto var(--space-4)',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-tertiary)',
        },
        emptyTitle: {
            margin: '0 0 var(--space-2) 0',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-base)',
            fontWeight: 'var(--font-weight-medium)',
        },
        emptyText: {
            margin: '0 0 var(--space-4) 0',
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
        },
        sidebar: {
            width: '280px',
            padding: 'var(--space-5)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            height: 'fit-content',
            flexShrink: 0,
        },
        sidebarSection: {
            marginBottom: 'var(--space-6)',
        },
        sidebarTitle: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            margin: '0 0 var(--space-4) 0',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
        },
        memberList: {
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
        },
        member: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
        },
        avatar: {
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-secondary)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'var(--color-text-inverse)',
            fontWeight: 'var(--font-weight-semibold)',
            fontSize: 'var(--font-size-sm)',
            flexShrink: 0,
        },
        memberInfo: {
            overflow: 'hidden',
        },
        memberName: {
            fontWeight: 'var(--font-weight-medium)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        memberRole: {
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-tertiary)',
            textTransform: 'capitalize',
        },
        inviteInput: {
            display: 'flex',
            gap: 'var(--space-2)',
        },
        codeInput: {
            flex: 1,
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
            fontFamily: 'monospace',
        },
        copyButton: {
            padding: 'var(--space-2)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all var(--transition-fast)',
        },
        inviteHint: {
            margin: 'var(--space-2) 0 0 0',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-tertiary)',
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
                <p>Loading workspace...</p>
            </div>
        );
    }

    if (!workspace) return null;

    return (
        <div>
            <Breadcrumb items={[{ label: workspace.name }]} />
            
            <div style={styles.container}>
                {/* Main Content */}
                <div style={styles.main}>
                    <div style={styles.header}>
                        <div style={styles.titleRow}>
                            <div>
                                <h1 style={styles.title}>{workspace.name}</h1>
                                <p style={styles.description}>
                                    {workspace.description || 'No description'}
                                </p>
                            </div>
                            <Button
                                variant="primary"
                                onClick={() => setShowCreateModal(true)}
                                icon={Plus}
                            >
                                New Board
                            </Button>
                        </div>
                    </div>

                    {boards.length === 0 ? (
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>
                                <Layout size={24} />
                            </div>
                            <h3 style={styles.emptyTitle}>No boards yet</h3>
                            <p style={styles.emptyText}>
                                Create your first board to start organizing tasks.
                            </p>
                            <Button
                                variant="primary"
                                onClick={() => setShowCreateModal(true)}
                                icon={Plus}
                            >
                                Create Board
                            </Button>
                        </div>
                    ) : (
                        <div style={styles.grid}>
                            {boards.map((board) => (
                                <div
                                    key={board._id}
                                    onClick={() => navigate(`/board/${board._id}`)}
                                    style={styles.boardCard}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                        e.currentTarget.style.borderColor = 'var(--color-primary)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.borderColor = 'var(--color-border)';
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => e.key === 'Enter' && navigate(`/board/${board._id}`)}
                                >
                                    <h3 style={styles.boardTitle}>{board.name}</h3>
                                    <p style={styles.boardMeta}>
                                        {board.columns?.length || 3} columns
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <aside style={styles.sidebar}>
                    <div style={styles.sidebarSection}>
                        <h3 style={styles.sidebarTitle}>
                            <Users size={16} /> Members
                        </h3>
                        <div style={styles.memberList}>
                            {workspace.members.map((member) => (
                                <div key={member.userId._id} style={styles.member}>
                                    <div style={styles.avatar}>
                                        {member.userId.displayName?.charAt(0).toUpperCase()}
                                    </div>
                                    <div style={styles.memberInfo}>
                                        <div style={styles.memberName}>
                                            {member.userId.displayName}
                                        </div>
                                        <div style={styles.memberRole}>
                                            {member.role}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={styles.sidebarSection}>
                        <h3 style={styles.sidebarTitle}>Invite People</h3>
                        <div style={styles.inviteInput}>
                            <input
                                type="text"
                                readOnly
                                value={workspace.inviteCode}
                                style={styles.codeInput}
                                aria-label="Invite code"
                            />
                            <button
                                onClick={copyInviteLink}
                                title="Copy invite link"
                                aria-label="Copy invite link"
                                style={styles.copyButton}
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}
                            >
                                {inviteCopied ? (
                                    <Check size={18} style={{ color: 'var(--color-success)' }} />
                                ) : (
                                    <Copy size={18} />
                                )}
                            </button>
                        </div>
                        <p style={styles.inviteHint}>
                            Share this code or link with your team
                        </p>
                    </div>
                </aside>
            </div>

            {/* Create Board Modal */}
            {showCreateModal && (
                <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Create Board</h2>
                            <button
                                style={styles.closeButton}
                                onClick={() => setShowCreateModal(false)}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={createBoard}>
                            <input
                                type="text"
                                value={newBoardName}
                                onChange={(e) => setNewBoardName(e.target.value)}
                                placeholder="Board name"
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
        </div>
    );
};

export default WorkspaceDashboard;

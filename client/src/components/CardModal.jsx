import React, { useState, useEffect, useRef } from 'react';
import { X, AlignLeft, Calendar, Flag, Users } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Button from './Button';
import ConfirmModal from './ConfirmModal';

const CardModal = ({ card, workspaceMembers, onClose, onUpdate }) => {
    const [title, setTitle] = useState(card.title);
    const [description, setDescription] = useState(card.description || '');
    const [priority, setPriority] = useState(card.priority || 'medium');
    const [dueDate, setDueDate] = useState(card.dueDate ? card.dueDate.split('T')[0] : '');
    const [assignees, setAssignees] = useState(card.assignees?.map((a) => a._id) || []);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const modalRef = useRef(null);
    const { error: showError } = useToast();

    // Focus trap and keyboard handling
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !showDeleteConfirm) {
                onClose();
            }
            // Tab trap
            if (e.key === 'Tab' && modalRef.current) {
                const focusableElements = modalRef.current.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose, showDeleteConfirm]);

    const handleSave = async () => {
        if (!title.trim()) {
            showError('Title is required');
            return;
        }

        setSaving(true);
        try {
            const { data } = await api.patch(`/api/cards/${card._id}`, {
                title: title.trim(),
                description,
                priority,
                dueDate: dueDate || null,
                assignees,
            });
            onUpdate(data);
        } catch {
            showError('Failed to update card');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await api.delete(`/api/cards/${card._id}`);
            onUpdate(null, card._id);
        } catch {
            showError('Failed to delete card');
            setDeleting(false);
        }
    };

    const toggleAssignee = (userId) => {
        if (assignees.includes(userId)) {
            setAssignees(assignees.filter((id) => id !== userId));
        } else {
            setAssignees([...assignees, userId]);
        }
    };

    const styles = {
        overlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--color-overlay)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: 'var(--space-10) var(--space-4)',
            zIndex: 'var(--z-modal)',
            overflowY: 'auto',
        },
        modal: {
            backgroundColor: 'var(--color-surface)',
            width: '100%',
            maxWidth: '700px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-lg)',
        },
        header: {
            padding: 'var(--space-5) var(--space-6)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 'var(--space-4)',
        },
        titleInput: {
            fontSize: 'var(--font-size-lg)',
            fontWeight: 'var(--font-weight-semibold)',
            border: 'none',
            background: 'transparent',
            color: 'var(--color-text-primary)',
            width: '100%',
            padding: 'var(--space-1)',
            borderRadius: 'var(--radius-sm)',
            transition: 'background-color var(--transition-fast)',
        },
        closeButton: {
            padding: 'var(--space-2)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all var(--transition-fast)',
        },
        body: {
            display: 'flex',
            flex: 1,
        },
        mainContent: {
            flex: 1,
            padding: 'var(--space-6)',
            borderRight: '1px solid var(--color-border)',
        },
        sidebar: {
            width: '220px',
            padding: 'var(--space-5)',
            backgroundColor: 'var(--color-background)',
            borderBottomRightRadius: 'var(--radius-md)',
        },
        section: {
            marginBottom: 'var(--space-6)',
        },
        sectionTitle: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            marginTop: 0,
            marginBottom: 'var(--space-3)',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-primary)',
        },
        sectionLabel: {
            marginTop: 0,
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
        },
        textarea: {
            width: '100%',
            minHeight: '120px',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
            resize: 'vertical',
            fontFamily: 'inherit',
            lineHeight: 'var(--line-height-normal)',
        },
        memberList: {
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
        },
        memberItem: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            transition: 'background-color var(--transition-fast)',
        },
        avatar: {
            width: '24px',
            height: '24px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-secondary)',
            color: 'var(--color-text-inverse)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            fontWeight: 'var(--font-weight-semibold)',
            flexShrink: 0,
        },
        memberName: {
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        select: {
            width: '100%',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
        },
        dateInput: {
            width: '100%',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
        },
        actions: {
            marginTop: 'var(--space-6)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
        },
    };

    return (
        <>
            <div style={styles.overlay} onClick={onClose}>
                <div
                    ref={modalRef}
                    style={styles.modal}
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="card-modal-title"
                >
                    <div style={styles.header}>
                        <input
                            id="card-modal-title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            style={styles.titleInput}
                            onFocus={(e) => (e.target.style.backgroundColor = 'var(--color-background)')}
                            onBlur={(e) => (e.target.style.backgroundColor = 'transparent')}
                            aria-label="Card title"
                        />
                        <button
                            onClick={onClose}
                            style={styles.closeButton}
                            aria-label="Close modal"
                            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)')}
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div style={styles.body}>
                        {/* Main Content */}
                        <div style={styles.mainContent}>
                            <div style={styles.section}>
                                <h4 style={styles.sectionTitle}>
                                    <AlignLeft size={16} /> Description
                                </h4>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Add a more detailed description..."
                                    style={styles.textarea}
                                    onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
                                    onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                                />
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div style={styles.sidebar}>
                            <div style={styles.section}>
                                <h5 style={styles.sectionLabel}>
                                    <Users size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                    Assignees
                                </h5>
                                <div style={styles.memberList}>
                                    {workspaceMembers.map((member) => {
                                        const isAssigned = assignees.includes(member.userId._id);
                                        return (
                                            <div
                                                key={member.userId._id}
                                                onClick={() => toggleAssignee(member.userId._id)}
                                                style={{
                                                    ...styles.memberItem,
                                                    backgroundColor: isAssigned
                                                        ? 'var(--color-primary-light)'
                                                        : 'transparent',
                                                }}
                                                onMouseOver={(e) => {
                                                    if (!isAssigned) {
                                                        e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                                                    }
                                                }}
                                                onMouseOut={(e) => {
                                                    if (!isAssigned) {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                    }
                                                }}
                                                role="checkbox"
                                                aria-checked={isAssigned}
                                                tabIndex={0}
                                                onKeyDown={(e) => e.key === 'Enter' && toggleAssignee(member.userId._id)}
                                            >
                                                <div style={styles.avatar}>
                                                    {member.userId.displayName?.[0]?.toUpperCase()}
                                                </div>
                                                <span style={styles.memberName}>{member.userId.displayName}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div style={styles.section}>
                                <h5 style={styles.sectionLabel}>
                                    <Flag size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                    Priority
                                </h5>
                                <select
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    style={styles.select}
                                    aria-label="Priority"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>

                            <div style={styles.section}>
                                <h5 style={styles.sectionLabel}>
                                    <Calendar size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                    Due Date
                                </h5>
                                <input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    style={styles.dateInput}
                                    aria-label="Due date"
                                />
                            </div>

                            <div style={styles.actions}>
                                <Button
                                    variant="primary"
                                    fullWidth
                                    onClick={handleSave}
                                    loading={saving}
                                >
                                    Save Changes
                                </Button>
                                <Button
                                    variant="danger"
                                    fullWidth
                                    onClick={() => setShowDeleteConfirm(true)}
                                    loading={deleting}
                                >
                                    Delete Card
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={handleDelete}
                title="Delete Card"
                message="Are you sure you want to delete this card? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
            />
        </>
    );
};

export default CardModal;

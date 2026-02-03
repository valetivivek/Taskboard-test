import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Calendar, X, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import CardModal from '../components/CardModal';
import Breadcrumb from '../components/Breadcrumb';
import Button from '../components/Button';

// Priority configuration
const PRIORITIES = {
    low: {
        label: 'Low',
        bg: 'var(--color-priority-low-bg)',
        text: 'var(--color-priority-low-text)',
        border: 'var(--color-priority-low-border)',
    },
    medium: {
        label: 'Medium',
        bg: 'var(--color-priority-medium-bg)',
        text: 'var(--color-priority-medium-text)',
        border: 'var(--color-priority-medium-border)',
    },
    high: {
        label: 'High',
        bg: 'var(--color-priority-high-bg)',
        text: 'var(--color-priority-high-text)',
        border: 'var(--color-priority-high-border)',
    },
    critical: {
        label: 'Critical',
        bg: 'var(--color-priority-critical-bg)',
        text: 'var(--color-priority-critical-text)',
        border: 'var(--color-priority-critical-border)',
    },
};

// Check if date is overdue
const isOverdue = (dateString) => {
    if (!dateString) return false;
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
};

// Format date for display
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
};

// --- Priority Badge Component ---
const PriorityBadge = ({ priority }) => {
    const config = PRIORITIES[priority] || PRIORITIES.medium;
    
    return (
        <span
            style={{
                fontSize: 'var(--font-size-xs)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: config.bg,
                color: config.text,
                border: `1px solid ${config.border}`,
                fontWeight: 'var(--font-weight-medium)',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
            }}
        >
            {config.label}
        </span>
    );
};

// --- Sortable Card Component ---
const SortableCard = ({ card, onClick }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: card._id, data: { card } });

    const overdue = isOverdue(card.dueDate);

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        backgroundColor: 'var(--color-surface)',
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border)',
        marginBottom: 'var(--space-3)',
        cursor: 'grab',
        boxShadow: isDragging ? 'var(--shadow-md)' : 'var(--shadow-sm)',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onClick(card)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onClick(card)}
            aria-label={`Card: ${card.title}`}
        >
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                gap: 'var(--space-2)',
                marginBottom: card.assignees?.length > 0 || card.dueDate ? 'var(--space-3)' : 0,
            }}>
                <div style={{ 
                    fontWeight: 'var(--font-weight-medium)', 
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--color-text-primary)',
                    flex: 1,
                }}>
                    {card.title}
                </div>
                <PriorityBadge priority={card.priority || 'medium'} />
            </div>

            {(card.assignees?.length > 0 || card.dueDate) && (
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                }}>
                    <div style={{ display: 'flex', gap: '2px' }}>
                        {card.assignees?.slice(0, 3).map((u) => (
                            <div
                                key={u._id}
                                title={u.displayName}
                                style={{
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: 'var(--radius-full)',
                                    backgroundColor: 'var(--color-secondary)',
                                    color: 'var(--color-text-inverse)',
                                    fontSize: '10px',
                                    fontWeight: 'var(--font-weight-semibold)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '2px solid var(--color-surface)',
                                    marginLeft: '-4px',
                                }}
                            >
                                {u.displayName?.[0]?.toUpperCase()}
                            </div>
                        ))}
                        {card.assignees?.length > 3 && (
                            <div
                                style={{
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: 'var(--radius-full)',
                                    backgroundColor: 'var(--color-border)',
                                    color: 'var(--color-text-secondary)',
                                    fontSize: '9px',
                                    fontWeight: 'var(--font-weight-medium)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '2px solid var(--color-surface)',
                                    marginLeft: '-4px',
                                }}
                            >
                                +{card.assignees.length - 3}
                            </div>
                        )}
                    </div>
                    {card.dueDate && (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-1)',
                                fontSize: 'var(--font-size-xs)',
                                color: overdue ? 'var(--color-error)' : 'var(--color-text-secondary)',
                                fontWeight: overdue ? 'var(--font-weight-medium)' : 'var(--font-weight-normal)',
                            }}
                        >
                            {overdue && <AlertCircle size={12} />}
                            <Calendar size={12} />
                            <span>{formatDate(card.dueDate)}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- Column Component ---
const Column = ({ title, cards, onAddCard, onCardClick }) => {
    const { setNodeRef } = useSortable({ id: title, data: { type: 'column', title } });

    return (
        <div
            ref={setNodeRef}
            style={{
                minWidth: '300px',
                maxWidth: '300px',
                backgroundColor: 'var(--color-background)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <div
                style={{
                    padding: 'var(--space-4)',
                    borderBottom: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-surface)',
                    borderTopLeftRadius: 'var(--radius-md)',
                    borderTopRightRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <h3 style={{ 
                    margin: 0, 
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 'var(--font-weight-semibold)',
                    color: 'var(--color-text-primary)',
                }}>
                    {title}
                </h3>
                <span
                    style={{
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--color-text-secondary)',
                        backgroundColor: 'var(--color-background)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        fontWeight: 'var(--font-weight-medium)',
                    }}
                >
                    {cards.length}
                </span>
            </div>

            <div style={{ padding: 'var(--space-4)', flex: 1, overflowY: 'auto' }}>
                <SortableContext items={cards.map((c) => c._id)} strategy={verticalListSortingStrategy}>
                    {cards.map((card) => (
                        <SortableCard key={card._id} card={card} onClick={onCardClick} />
                    ))}
                </SortableContext>
                <button
                    onClick={() => onAddCard(title)}
                    style={{
                        width: '100%',
                        padding: 'var(--space-3)',
                        marginTop: 'var(--space-2)',
                        backgroundColor: 'transparent',
                        border: '1px dashed var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 'var(--space-2)',
                        fontSize: 'var(--font-size-sm)',
                        transition: 'all var(--transition-fast)',
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                        e.currentTarget.style.borderColor = 'var(--color-primary)';
                        e.currentTarget.style.color = 'var(--color-primary)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.borderColor = 'var(--color-border)';
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }}
                >
                    <Plus size={16} /> Add Card
                </button>
            </div>
        </div>
    );
};

const BoardPage = () => {
    const { id } = useParams();
    const [board, setBoard] = useState(null);
    const [workspace, setWorkspace] = useState(null);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeDragItem, setActiveDragItem] = useState(null);
    const [workspaceMembers, setWorkspaceMembers] = useState([]);

    // Create Card Modal state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newCardColumn, setNewCardColumn] = useState('');
    const [newCardTitle, setNewCardTitle] = useState('');
    const [newCardPriority, setNewCardPriority] = useState('medium');
    const [newCardAssignees, setNewCardAssignees] = useState([]);
    const [createLoading, setCreateLoading] = useState(false);

    // Edit Card Modal
    const [editingCard, setEditingCard] = useState(null);

    const { success, error: showError } = useToast();

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        fetchData();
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

    const fetchData = async () => {
        try {
            const [boardRes, cardsRes] = await Promise.all([
                api.get(`/api/boards/${id}`),
                api.get(`/api/cards/board/${id}`),
            ]);
            setBoard(boardRes.data);
            setCards(cardsRes.data);

            const wsRes = await api.get(`/api/workspaces/${boardRes.data.workspaceId}`);
            setWorkspace(wsRes.data);
            setWorkspaceMembers(wsRes.data.members);
        } catch (err) {
            showError('Failed to load board');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const createCard = async (e) => {
        e.preventDefault();
        if (!newCardTitle.trim()) return;

        setCreateLoading(true);
        try {
            const { data } = await api.post('/api/cards', {
                boardId: id,
                column: newCardColumn,
                title: newCardTitle.trim(),
                priority: newCardPriority,
                assignees: newCardAssignees,
            });
            
            // Populate assignees for display
            if (newCardAssignees.length > 0) {
                data.assignees = workspaceMembers
                    .filter(m => newCardAssignees.includes(m.userId._id))
                    .map(m => m.userId);
            }
            
            setCards([...cards, data]);
            setShowCreateModal(false);
            setNewCardTitle('');
            setNewCardPriority('medium');
            setNewCardAssignees([]);
            success('Card created');
        } catch {
            showError('Failed to create card');
        } finally {
            setCreateLoading(false);
        }
    };

    const onCardUpdate = (updatedCard, deletedId) => {
        if (deletedId) {
            setCards(cards.filter((c) => c._id !== deletedId));
            success('Card deleted');
        } else if (updatedCard) {
            setCards(cards.map((c) => (c._id === updatedCard._id ? updatedCard : c)));
            success('Card updated');
        }
        setEditingCard(null);
    };

    const handleDragStart = (event) => {
        const { active } = event;
        const card = cards.find((c) => c._id === active.id);
        setActiveDragItem(card);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveDragItem(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeCard = cards.find((c) => c._id === activeId);
        if (!activeCard) return;

        const overCard = cards.find((c) => c._id === overId);
        let newColumn = activeCard.column;
        let newOrder = activeCard.order;

        if (overCard) {
            newColumn = overCard.column;
            newOrder = overCard.order;
        } else {
            if (board.columns.includes(overId)) {
                newColumn = overId;
                newOrder = cards.filter((c) => c.column === newColumn).length;
            }
        }

        if (activeCard.column !== newColumn || activeId !== overId) {
            const oldCards = [...cards];
            const newCards = cards.map((c) => {
                if (c._id === activeId) {
                    return { ...c, column: newColumn, order: newOrder };
                }
                return c;
            });
            setCards(newCards);

            try {
                await api.patch(`/api/cards/${activeId}`, {
                    column: newColumn,
                    order: newOrder,
                });
} catch {
            setCards(oldCards);
            showError('Failed to move card');
        }
        }
    };

    const handleDragOver = (event) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeCard = cards.find((c) => c._id === activeId);
        const overCard = cards.find((c) => c._id === overId);

        if (!activeCard) return;

        const activeColumn = activeCard.column;
        const overColumn = overCard ? overCard.column : board.columns.includes(overId) ? overId : null;

        if (activeColumn !== overColumn && overColumn) {
            setCards((items) => {
                return items.map((item) => {
                    if (item._id === activeId) {
                        return { ...item, column: overColumn };
                    }
                    return item;
                });
            });
        }
    };

    const toggleAssignee = (userId) => {
        if (newCardAssignees.includes(userId)) {
            setNewCardAssignees(newCardAssignees.filter((id) => id !== userId));
        } else {
            setNewCardAssignees([...newCardAssignees, userId]);
        }
    };

    const styles = {
        loadingContainer: {
            textAlign: 'center',
            padding: 'var(--space-12)',
            color: 'var(--color-text-secondary)',
        },
        container: {
            height: 'calc(100vh - 160px)',
            display: 'flex',
            flexDirection: 'column',
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-4)',
        },
        title: {
            margin: 0,
            fontSize: 'var(--font-size-lg)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-primary)',
        },
        memberCount: {
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
        },
        boardArea: {
            flex: 1,
            overflowX: 'auto',
            display: 'flex',
            gap: 'var(--space-5)',
            alignItems: 'flex-start',
            paddingBottom: 'var(--space-4)',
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
            maxWidth: '480px',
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
        formGroup: {
            marginBottom: 'var(--space-4)',
        },
        label: {
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-text-secondary)',
        },
        input: {
            width: '100%',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-base)',
        },
        select: {
            width: '100%',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
        },
        assigneeList: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
        },
        assigneeChip: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--font-size-sm)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            border: '1px solid var(--color-border)',
        },
        modalActions: {
            display: 'flex',
            gap: 'var(--space-3)',
            justifyContent: 'flex-end',
            marginTop: 'var(--space-6)',
        },
        dragOverlay: {
            backgroundColor: 'var(--color-surface)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-lg)',
            opacity: 0.9,
        },
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <p>Loading board...</p>
            </div>
        );
    }

    if (!board) {
        return (
            <div style={styles.loadingContainer}>
                <p>Board not found</p>
            </div>
        );
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            {workspace && (
                <Breadcrumb
                    items={[
                        { label: workspace.name, path: `/workspace/${workspace._id}` },
                        { label: board.name },
                    ]}
                />
            )}

            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}>{board.name}</h1>
                    <div style={styles.memberCount}>
                        {workspaceMembers.length} team member{workspaceMembers.length !== 1 ? 's' : ''}
                    </div>
                </div>

                <div style={styles.boardArea}>
                    {board?.columns?.map((column) => (
                        <Column
                            key={column}
                            title={column}
                            cards={cards.filter((c) => c.column === column)}
                            onAddCard={(col) => {
                                setNewCardColumn(col);
                                setShowCreateModal(true);
                            }}
                            onCardClick={(card) => setEditingCard(card)}
                        />
                    ))}
                </div>

                {/* Create Card Modal */}
                {showCreateModal && (
                    <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                            <div style={styles.modalHeader}>
                                <h2 style={styles.modalTitle}>Add Card to {newCardColumn}</h2>
                                <button
                                    style={styles.closeButton}
                                    onClick={() => setShowCreateModal(false)}
                                    aria-label="Close"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={createCard}>
                                <div style={styles.formGroup}>
                                    <label htmlFor="cardTitle" style={styles.label}>
                                        Title
                                    </label>
                                    <input
                                        id="cardTitle"
                                        autoFocus
                                        type="text"
                                        value={newCardTitle}
                                        onChange={(e) => setNewCardTitle(e.target.value)}
                                        placeholder="Enter card title"
                                        required
                                        style={styles.input}
                                        onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
                                        onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label htmlFor="cardPriority" style={styles.label}>
                                        Priority
                                    </label>
                                    <select
                                        id="cardPriority"
                                        value={newCardPriority}
                                        onChange={(e) => setNewCardPriority(e.target.value)}
                                        style={styles.select}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Assignees (optional)</label>
                                    <div style={styles.assigneeList}>
                                        {workspaceMembers.map((member) => {
                                            const isSelected = newCardAssignees.includes(member.userId._id);
                                            return (
                                                <div
                                                    key={member.userId._id}
                                                    onClick={() => toggleAssignee(member.userId._id)}
                                                    style={{
                                                        ...styles.assigneeChip,
                                                        backgroundColor: isSelected
                                                            ? 'var(--color-primary-light)'
                                                            : 'var(--color-surface)',
                                                        borderColor: isSelected
                                                            ? 'var(--color-primary)'
                                                            : 'var(--color-border)',
                                                        color: isSelected
                                                            ? 'var(--color-primary)'
                                                            : 'var(--color-text-primary)',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            width: '20px',
                                                            height: '20px',
                                                            borderRadius: 'var(--radius-full)',
                                                            backgroundColor: 'var(--color-secondary)',
                                                            color: 'var(--color-text-inverse)',
                                                            fontSize: '10px',
                                                            fontWeight: 'var(--font-weight-semibold)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                        }}
                                                    >
                                                        {member.userId.displayName?.[0]?.toUpperCase()}
                                                    </div>
                                                    <span>{member.userId.displayName}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div style={styles.modalActions}>
                                    <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" variant="primary" loading={createLoading}>
                                        Add Card
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit Card Modal */}
                {editingCard && (
                    <CardModal
                        card={editingCard}
                        workspaceMembers={workspaceMembers}
                        onClose={() => setEditingCard(null)}
                        onUpdate={onCardUpdate}
                    />
                )}

                <DragOverlay>
                    {activeDragItem ? (
                        <div style={styles.dragOverlay}>
                            <div style={{ fontWeight: 'var(--font-weight-medium)' }}>
                                {activeDragItem.title}
                            </div>
                        </div>
                    ) : null}
                </DragOverlay>
            </div>
        </DndContext>
    );
};

export default BoardPage;

import React, { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger' // 'danger' | 'warning' | 'default'
}) => {
    const modalRef = useRef(null);
    const confirmButtonRef = useRef(null);

    // Focus trap and keyboard handling
    useEffect(() => {
        if (isOpen) {
            // Focus the confirm button when modal opens
            confirmButtonRef.current?.focus();

            const handleKeyDown = (e) => {
                if (e.key === 'Escape') {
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
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const getConfirmButtonStyle = () => {
        const base = {
            padding: 'var(--space-3) var(--space-5)',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            fontWeight: 'var(--font-weight-medium)',
            fontSize: 'var(--font-size-sm)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            color: 'var(--color-text-inverse)',
        };

        switch (variant) {
            case 'danger':
                return {
                    ...base,
                    backgroundColor: 'var(--color-error)',
                };
            case 'warning':
                return {
                    ...base,
                    backgroundColor: 'var(--color-warning)',
                };
            default:
                return {
                    ...base,
                    backgroundColor: 'var(--color-primary)',
                };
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
            alignItems: 'center',
            zIndex: 'var(--z-modal)',
            animation: 'fadeIn 0.15s ease-out',
        },
        modal: {
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            width: '100%',
            maxWidth: '400px',
            margin: 'var(--space-4)',
            animation: 'scaleIn 0.15s ease-out',
        },
        header: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            padding: 'var(--space-6)',
            paddingBottom: 'var(--space-4)',
        },
        iconWrapper: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: variant === 'danger' ? 'var(--color-error-light)' : 'var(--color-warning-light)',
            color: variant === 'danger' ? 'var(--color-error)' : 'var(--color-warning)',
            flexShrink: 0,
        },
        title: {
            margin: 0,
            fontSize: 'var(--font-size-md)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-text-primary)',
        },
        body: {
            padding: '0 var(--space-6)',
            paddingBottom: 'var(--space-6)',
        },
        message: {
            margin: 0,
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--line-height-relaxed)',
        },
        footer: {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 'var(--space-3)',
            padding: 'var(--space-4) var(--space-6)',
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            borderBottomLeftRadius: 'var(--radius-md)',
            borderBottomRightRadius: 'var(--radius-md)',
        },
        cancelButton: {
            padding: 'var(--space-3) var(--space-5)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            fontWeight: 'var(--font-weight-medium)',
            fontSize: 'var(--font-size-sm)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
        },
    };

    return (
        <>
            <style>
                {`
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes scaleIn {
                        from { 
                            opacity: 0;
                            transform: scale(0.95);
                        }
                        to { 
                            opacity: 1;
                            transform: scale(1);
                        }
                    }
                `}
            </style>
            <div 
                style={styles.overlay} 
                onClick={onClose}
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-modal-title"
            >
                <div 
                    ref={modalRef}
                    style={styles.modal} 
                    onClick={(e) => e.stopPropagation()}
                >
                    <div style={styles.header}>
                        <div style={styles.iconWrapper}>
                            <AlertTriangle size={20} />
                        </div>
                        <h2 id="confirm-modal-title" style={styles.title}>{title}</h2>
                    </div>
                    <div style={styles.body}>
                        <p style={styles.message}>{message}</p>
                    </div>
                    <div style={styles.footer}>
                        <button
                            onClick={onClose}
                            style={styles.cancelButton}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}
                        >
                            {cancelText}
                        </button>
                        <button
                            ref={confirmButtonRef}
                            onClick={() => {
                                onConfirm();
                                onClose();
                            }}
                            style={getConfirmButtonStyle()}
                            onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
                            onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ConfirmModal;

import React from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const Toast = ({ toasts, onRemove }) => {
    const getIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle size={20} />;
            case 'error':
                return <AlertCircle size={20} />;
            case 'warning':
                return <AlertTriangle size={20} />;
            default:
                return <Info size={20} />;
        }
    };

    const getStyles = (type) => {
        const baseStyles = {
            display: 'flex',
            alignItems: 'flex-start',
            gap: 'var(--space-3)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            minWidth: '300px',
            maxWidth: '450px',
            animation: 'slideIn 0.2s ease-out',
        };

        switch (type) {
            case 'success':
                return {
                    ...baseStyles,
                    backgroundColor: 'var(--color-success-light)',
                    border: '1px solid var(--color-success)',
                    color: 'var(--color-success)',
                };
            case 'error':
                return {
                    ...baseStyles,
                    backgroundColor: 'var(--color-error-light)',
                    border: '1px solid var(--color-error)',
                    color: 'var(--color-error)',
                };
            case 'warning':
                return {
                    ...baseStyles,
                    backgroundColor: 'var(--color-warning-light)',
                    border: '1px solid var(--color-warning)',
                    color: 'var(--color-warning)',
                };
            default:
                return {
                    ...baseStyles,
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                };
        }
    };

    const styles = {
        container: {
            position: 'fixed',
            bottom: 'var(--space-6)',
            right: 'var(--space-6)',
            zIndex: 'var(--z-toast)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
        },
        content: {
            flex: 1,
            fontSize: 'var(--font-size-sm)',
            lineHeight: 'var(--line-height-normal)',
        },
        closeButton: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-1)',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            opacity: 0.7,
            transition: 'opacity var(--transition-fast)',
        },
    };

    if (toasts.length === 0) return null;

    return (
        <>
            <style>
                {`
                    @keyframes slideIn {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `}
            </style>
            <div style={styles.container} role="region" aria-label="Notifications">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        style={getStyles(toast.type)}
                        role="alert"
                        aria-live="polite"
                    >
                        <span style={{ flexShrink: 0 }}>{getIcon(toast.type)}</span>
                        <span style={styles.content}>{toast.message}</span>
                        <button
                            onClick={() => onRemove(toast.id)}
                            style={styles.closeButton}
                            aria-label="Dismiss notification"
                            onMouseOver={(e) => (e.currentTarget.style.opacity = 1)}
                            onMouseOut={(e) => (e.currentTarget.style.opacity = 0.7)}
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
};

export default Toast;

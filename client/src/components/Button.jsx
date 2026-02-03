import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({
    children,
    variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size = 'medium', // 'small' | 'medium' | 'large'
    loading = false,
    disabled = false,
    fullWidth = false,
    type = 'button',
    icon: Icon = null,
    iconPosition = 'left',
    onClick,
    ...props
}) => {
    const getVariantStyles = () => {
        const variants = {
            primary: {
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-text-inverse)',
                border: 'none',
                hoverBg: 'var(--color-primary-hover)',
            },
            secondary: {
                backgroundColor: 'var(--color-secondary)',
                color: 'var(--color-text-inverse)',
                border: 'none',
                hoverBg: 'var(--color-secondary-hover)',
            },
            outline: {
                backgroundColor: 'transparent',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
                hoverBg: 'var(--color-surface-hover)',
            },
            ghost: {
                backgroundColor: 'transparent',
                color: 'var(--color-text-primary)',
                border: 'none',
                hoverBg: 'var(--color-surface-hover)',
            },
            danger: {
                backgroundColor: 'var(--color-error)',
                color: 'var(--color-text-inverse)',
                border: 'none',
                hoverBg: 'var(--color-error-hover)',
            },
        };
        return variants[variant] || variants.primary;
    };

    const getSizeStyles = () => {
        const sizes = {
            small: {
                padding: 'var(--space-2) var(--space-3)',
                fontSize: 'var(--font-size-xs)',
                gap: 'var(--space-1)',
                iconSize: 14,
            },
            medium: {
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--font-size-sm)',
                gap: 'var(--space-2)',
                iconSize: 16,
            },
            large: {
                padding: 'var(--space-4) var(--space-6)',
                fontSize: 'var(--font-size-base)',
                gap: 'var(--space-2)',
                iconSize: 18,
            },
        };
        return sizes[size] || sizes.medium;
    };

    const variantStyles = getVariantStyles();
    const sizeStyles = getSizeStyles();

    const styles = {
        button: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: sizeStyles.gap,
            padding: sizeStyles.padding,
            fontSize: sizeStyles.fontSize,
            fontWeight: 'var(--font-weight-medium)',
            fontFamily: 'inherit',
            lineHeight: 'var(--line-height-tight)',
            borderRadius: 'var(--radius-sm)',
            cursor: disabled || loading ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.5 : 1,
            transition: 'all var(--transition-fast)',
            textDecoration: 'none',
            width: fullWidth ? '100%' : 'auto',
            backgroundColor: variantStyles.backgroundColor,
            color: variantStyles.color,
            border: variantStyles.border,
        },
        spinner: {
            animation: 'spin 1s linear infinite',
        },
    };

    const handleMouseOver = (e) => {
        if (!disabled && !loading) {
            e.currentTarget.style.backgroundColor = variantStyles.hoverBg;
        }
    };

    const handleMouseOut = (e) => {
        if (!disabled && !loading) {
            e.currentTarget.style.backgroundColor = variantStyles.backgroundColor;
        }
    };

    const renderIcon = () => {
        if (loading) {
            return (
                <>
                    <style>
                        {`
                            @keyframes spin {
                                from { transform: rotate(0deg); }
                                to { transform: rotate(360deg); }
                            }
                        `}
                    </style>
                    <Loader2 size={sizeStyles.iconSize} style={styles.spinner} />
                </>
            );
        }
        if (Icon) {
            return <Icon size={sizeStyles.iconSize} />;
        }
        return null;
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            onClick={onClick}
            style={styles.button}
            onMouseOver={handleMouseOver}
            onMouseOut={handleMouseOut}
            {...props}
        >
            {(iconPosition === 'left' || loading) && renderIcon()}
            {children}
            {iconPosition === 'right' && !loading && Icon && <Icon size={sizeStyles.iconSize} />}
        </button>
    );
};

export default Button;

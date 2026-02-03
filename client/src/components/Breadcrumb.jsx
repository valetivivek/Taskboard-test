import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumb = ({ items }) => {
    const styles = {
        nav: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            marginBottom: 'var(--space-4)',
            fontSize: 'var(--font-size-sm)',
        },
        item: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
        },
        link: {
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
            padding: 'var(--space-1) var(--space-2)',
            borderRadius: 'var(--radius-sm)',
            transition: 'all var(--transition-fast)',
        },
        separator: {
            color: 'var(--color-text-tertiary)',
            display: 'flex',
            alignItems: 'center',
        },
        current: {
            color: 'var(--color-text-primary)',
            fontWeight: 'var(--font-weight-medium)',
            padding: 'var(--space-1) var(--space-2)',
        },
    };

    return (
        <nav aria-label="Breadcrumb" style={styles.nav}>
            <div style={styles.item}>
                <Link 
                    to="/" 
                    style={styles.link}
                    aria-label="Home"
                    onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                        e.currentTarget.style.color = 'var(--color-text-primary)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }}
                >
                    <Home size={14} />
                    <span>Workspaces</span>
                </Link>
            </div>

            {items.map((item, index) => (
                <React.Fragment key={item.path || index}>
                    <span style={styles.separator}>
                        <ChevronRight size={14} />
                    </span>
                    <div style={styles.item}>
                        {index === items.length - 1 ? (
                            <span style={styles.current} aria-current="page">
                                {item.label}
                            </span>
                        ) : (
                            <Link 
                                to={item.path} 
                                style={styles.link}
                                onMouseOver={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                                    e.currentTarget.style.color = 'var(--color-text-primary)';
                                }}
                                onMouseOut={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                                }}
                            >
                                {item.label}
                            </Link>
                        )}
                    </div>
                </React.Fragment>
            ))}
        </nav>
    );
};

export default Breadcrumb;

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, ChevronDown, LogOut, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close dropdown on Escape key
    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            setDropdownOpen(false);
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const styles = {
        header: {
            padding: 'var(--space-4)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--color-surface)',
        },
        logo: {
            margin: 0,
            fontSize: 'var(--font-size-lg)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-primary)',
            textDecoration: 'none',
        },
        rightSection: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
        },
        themeToggle: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'transparent',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
        },
        userMenuContainer: {
            position: 'relative',
        },
        userMenuButton: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'transparent',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
        },
        avatar: {
            width: '28px',
            height: '28px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-secondary)',
            color: 'var(--color-text-inverse)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-semibold)',
        },
        userName: {
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            maxWidth: '120px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        dropdown: {
            position: 'absolute',
            top: 'calc(100% + var(--space-2))',
            right: 0,
            minWidth: '180px',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 'var(--z-dropdown)',
            overflow: 'hidden',
        },
        dropdownItem: {
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            width: '100%',
            padding: 'var(--space-3) var(--space-4)',
            backgroundColor: 'transparent',
            border: 'none',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-sm)',
            cursor: 'pointer',
            transition: 'background-color var(--transition-fast)',
            textAlign: 'left',
        },
        dropdownDivider: {
            height: '1px',
            backgroundColor: 'var(--color-border)',
            margin: 'var(--space-1) 0',
        },
        logoutItem: {
            color: 'var(--color-error)',
        },
    };

    return (
        <header style={styles.header}>
            <Link to="/" style={styles.logo}>
                TaskBoard
            </Link>

            <div style={styles.rightSection}>
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    style={styles.themeToggle}
                    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                {/* User Menu */}
                {user && (
                    <div style={styles.userMenuContainer} ref={dropdownRef}>
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            style={styles.userMenuButton}
                            aria-expanded={dropdownOpen}
                            aria-haspopup="true"
                            aria-label="User menu"
                        >
                            <div style={styles.avatar}>
                                {user.displayName?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <span style={styles.userName}>{user.displayName}</span>
                            <ChevronDown 
                                size={16} 
                                style={{ 
                                    transition: 'transform var(--transition-fast)',
                                    transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                                }} 
                            />
                        </button>

                        {dropdownOpen && (
                            <div style={styles.dropdown} role="menu">
                                <button
                                    style={styles.dropdownItem}
                                    role="menuitem"
                                    onClick={() => {
                                        setDropdownOpen(false);
                                        // Profile page could be added later
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <User size={16} />
                                    <span>{user.email}</span>
                                </button>
                                <div style={styles.dropdownDivider} />
                                <button
                                    style={{ ...styles.dropdownItem, ...styles.logoutItem }}
                                    role="menuitem"
                                    onClick={handleLogout}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--color-error-light)'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <LogOut size={16} />
                                    <span>Log out</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;

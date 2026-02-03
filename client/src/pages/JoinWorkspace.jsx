import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Button from '../components/Button';

const JoinWorkspace = () => {
    const { code } = useParams();
    const [inviteCode, setInviteCode] = useState(code || '');
    const [loading, setLoading] = useState(false);
    const [autoJoining, setAutoJoining] = useState(!!code);
    const navigate = useNavigate();
    const { success, error: showError } = useToast();

    // Auto-join if code is in URL
    useEffect(() => {
        if (code) {
            handleJoin();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code]);

    const handleJoin = async (e) => {
        if (e) e.preventDefault();
        if (!inviteCode.trim()) return;

        setLoading(true);
        try {
            const { data } = await api.post(`/api/workspaces/join/${inviteCode.trim().toUpperCase()}`);
            success('Successfully joined workspace!');
            navigate(`/workspace/${data._id}`);
        } catch (err) {
            showError(err.response?.data?.message || 'Failed to join workspace. Invalid or expired code.');
            setAutoJoining(false);
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
        },
        card: {
            backgroundColor: 'var(--color-surface)',
            padding: 'var(--space-8)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            width: '100%',
            maxWidth: '420px',
            border: '1px solid var(--color-border)',
            textAlign: 'center',
        },
        iconWrapper: {
            width: '64px',
            height: '64px',
            margin: '0 auto var(--space-4)',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)',
        },
        title: {
            marginTop: 0,
            marginBottom: 'var(--space-2)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-xl)',
            fontWeight: 'var(--font-weight-bold)',
        },
        subtitle: {
            margin: '0 0 var(--space-6) 0',
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
        },
        input: {
            width: '100%',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-background)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--font-size-lg)',
            textAlign: 'center',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--space-4)',
        },
        actions: {
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
        },
        backLink: {
            marginTop: 'var(--space-4)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
        },
    };

    if (autoJoining && loading) {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <div style={styles.iconWrapper}>
                        <Users size={28} />
                    </div>
                    <h2 style={styles.title}>Joining Workspace...</h2>
                    <p style={styles.subtitle}>Please wait while we add you to the workspace.</p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.iconWrapper}>
                    <Users size={28} />
                </div>
                <h2 style={styles.title}>Join a Workspace</h2>
                <p style={styles.subtitle}>
                    Enter the invite code shared by your team to join their workspace.
                </p>

                <form onSubmit={handleJoin}>
                    <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="ABC123"
                        required
                        autoFocus
                        maxLength={10}
                        style={styles.input}
                        onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                        onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                        aria-label="Invite code"
                    />
                    <div style={styles.actions}>
                        <Button
                            type="submit"
                            variant="primary"
                            size="large"
                            fullWidth
                            loading={loading}
                        >
                            Join Workspace
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            fullWidth
                            onClick={() => navigate('/')}
                        >
                            Back to Workspaces
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default JoinWorkspace;

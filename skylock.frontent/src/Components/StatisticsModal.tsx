import React, { useState } from 'react'
import { getUsedSpace, getAmountOfFiles, StatisticsDTO } from '../services/api'

type Props = {
    onClose: () => void
    token: string | undefined
}

export default function StatisticsModal({ onClose, token }: Props) {
    const [stats, setStats] = useState<StatisticsDTO | null>(null)
    const [fileCount, setFileCount] = useState<number | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchStats = async () => {
        setLoading(true)
        setError(null)
        try {
            const [space, count] = await Promise.all([
                getUsedSpace(token),
                getAmountOfFiles(token),
            ])
            setStats(space)
            setFileCount(count)
        } catch (e) {
            setError('Nie udało się pobrać statystyk.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
                padding: 16,
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Statystyki"
            onClick={onClose}
        >
            <div
                className="card"
                style={{ width: '100%', maxWidth: 480, boxSizing: 'border-box' }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h3 style={{ margin: 0, color: '#fff' }}>Statystyki uzytkownika</h3>
                    <button className="btn btn-outline-light btn-sm" onClick={onClose}>
                        Zamknij
                    </button>
                </div>

                <div style={{ marginBottom: 20 }}>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={fetchStats}
                        disabled={loading}
                    >
                        {loading ? 'Ładowanie…' : 'Pobierz statystyki'}
                    </button>
                </div>

                {error && (
                    <div style={{ color: 'var(--danger, #f87171)', marginBottom: 12, fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                {stats !== null && fileCount !== null && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Zajęte miejsce</span>
                            <span style={{ fontWeight: 600 }}>{stats.usedSpace.toFixed(2)} MB</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Liczba plików</span>
                            <span style={{ fontWeight: 600 }}>{fileCount}</span>
                        </div>
                    </div>
                )}

                {!stats && !loading && !error && (
                    <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
                        Kliknij przycisk, aby załadować dane.
                    </p>
                )}
            </div>
        </div>
    )
}
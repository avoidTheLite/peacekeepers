import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils.ts';

export const LobbyPage = (): React.JSX.Element => {
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speed: '1x' }),
      });
      if (!res.ok) throw new Error('Failed to create session');
      const data = (await res.json()) as { sessionId: string };
      navigate(`/play/${data.sessionId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    // TODO: look up session by join code
    setError('Join by code coming soon — use direct session URL for now');
  };

  return (
    <div className="flex h-full items-center justify-center" style={{ background: 'hsl(var(--background))' }}>
      <div
        className="flex flex-col gap-8 p-10 border rounded-sm"
        style={{
          background: 'hsl(var(--card))',
          borderColor: 'hsl(var(--pk-border-hi))',
          minWidth: 380,
        }}
      >
        {/* Logo */}
        <div className="flex flex-col gap-1">
          <h1
            className="font-display tracking-widest text-sm uppercase"
            style={{ color: 'hsl(var(--primary))', letterSpacing: '0.25em' }}
          >
            Peacekeepers
          </h1>
          <p className="font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
            SRE OPERATIONS SIMULATION
          </p>
        </div>

        {/* Create session */}
        <div className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wider font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
            New Session
          </p>
          <button
            onClick={handleCreate}
            disabled={loading}
            className={cn(
              'px-4 py-2 text-sm font-mono border rounded-sm transition-all',
              'hover:bg-[hsl(var(--accent)/0.12)]',
              loading && 'opacity-50 cursor-not-allowed',
            )}
            style={{
              borderColor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary))',
            }}
          >
            {loading ? 'CREATING...' : 'CREATE SESSION'}
          </button>
        </div>

        {/* Join session */}
        <form onSubmit={handleJoin} className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wider font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Join Session
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              placeholder="JOIN CODE"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="flex-1 px-3 py-2 text-sm font-mono bg-transparent border rounded-sm outline-none"
              style={{
                borderColor: 'hsl(var(--pk-border))',
                color: 'hsl(var(--foreground))',
              }}
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-mono border rounded-sm transition-all hover:bg-[hsl(var(--accent)/0.12)]"
              style={{ borderColor: 'hsl(var(--pk-border-hi))', color: 'hsl(var(--muted-foreground))' }}
            >
              JOIN
            </button>
          </div>
        </form>

        {error && (
          <p className="text-xs font-mono animate-fade-in" style={{ color: 'hsl(var(--destructive))' }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

import { Building2, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../auth/useAuth';

export function LoginPage() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur text-white font-bold text-2xl mb-4">
            SS
          </div>
          <h1 className="text-3xl font-bold text-white">Self-Service Portal</h1>
          <p className="mt-2 text-brand-200">
            Run IT automation runbooks — without opening a ticket
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-gray-900 text-center mb-2">
            Sign in to continue
          </h2>
          <p className="text-sm text-gray-500 text-center mb-6">
            Use your organizational Microsoft account
          </p>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={login}
            icon={
              <svg viewBox="0 0 21 21" className="h-5 w-5" aria-hidden>
                <rect x="1"  y="1"  width="9" height="9" fill="#f25022" />
                <rect x="11" y="1"  width="9" height="9" fill="#7fba00" />
                <rect x="1"  y="11" width="9" height="9" fill="#00a4ef" />
                <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
              </svg>
            }
          >
            Sign in with Microsoft
          </Button>

          {/* Features */}
          <div className="mt-8 space-y-3 border-t border-gray-100 pt-6">
            {[
              { icon: Building2,   text: 'Multi-tenant — works with any Azure AD organization' },
              { icon: ShieldCheck, text: 'Group-based access — only see what you are allowed to run' },
              { icon: Zap,         text: 'Powered by Azure Functions with PowerShell runbooks' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-3 text-sm text-gray-600">
                <Icon className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

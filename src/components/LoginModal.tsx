import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { devLogin } from '../lib/api';
import { User } from '../types';
import { LogIn, ShieldAlert, Code2, Sparkles } from 'lucide-react';

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onOpenChange, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'admin' | 'contributor' | 'reader'>('contributor');

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google/login';
  };

  const handleGitHubLogin = () => {
    window.location.href = '/api/auth/github/login';
  };

  const handleDevLoginSubmit = async (email?: string, name?: string, role?: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await devLogin(email, name, role);
      if (res.user) {
        onSuccess(res.user);
        onOpenChange(false);
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-border/40 bg-background/95 backdrop-blur-xl shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">Sign In to Blogging Platform</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Choose your preferred SSO provider or test with quick Dev credentials
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <div className="p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Tabs defaultValue="sso" className="w-full mt-2">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="sso" className="text-xs font-semibold">SSO Providers</TabsTrigger>
            <TabsTrigger value="dev" className="text-xs font-semibold flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> Dev Quick Login
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sso" className="space-y-3">
            <Button
              variant="outline"
              className="w-full h-11 justify-center gap-3 border-border/60 hover:bg-muted/80 transition-all text-sm font-medium"
              onClick={handleGoogleLogin}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google SSO
            </Button>

            <Button
              variant="outline"
              className="w-full h-11 justify-center gap-3 border-border/60 hover:bg-muted/80 transition-all text-sm font-medium"
              onClick={handleGitHubLogin}
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              Continue with GitHub SSO
            </Button>
          </TabsContent>

          <TabsContent value="dev" className="space-y-3">
            <div className="grid grid-cols-3 gap-2 mb-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex flex-col items-center py-3 h-auto gap-1 border-emerald-500/30 hover:border-emerald-500/80 hover:bg-emerald-500/10 text-xs"
                onClick={() => handleDevLoginSubmit('admin@example.com', 'System Admin', 'admin')}
                disabled={loading}
              >
                <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700 text-[10px]">Admin</Badge>
                <span className="font-semibold text-foreground">admin@example.com</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex flex-col items-center py-3 h-auto gap-1 border-blue-500/30 hover:border-blue-500/80 hover:bg-blue-500/10 text-xs"
                onClick={() => handleDevLoginSubmit('author@example.com', 'Alice Contributor', 'contributor')}
                disabled={loading}
              >
                <Badge variant="secondary" className="bg-blue-600 text-white text-[10px]">Contributor</Badge>
                <span className="font-semibold text-foreground">author@example.com</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex flex-col items-center py-3 h-auto gap-1 border-purple-500/30 hover:border-purple-500/80 hover:bg-purple-500/10 text-xs"
                onClick={() => handleDevLoginSubmit('reader@example.com', 'Bob Reader', 'reader')}
                disabled={loading}
              >
                <Badge variant="outline" className="text-purple-400 border-purple-500/40 text-[10px]">Reader</Badge>
                <span className="font-semibold text-foreground">reader@example.com</span>
              </Button>
            </div>

            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-background px-2 text-muted-foreground font-semibold">Or Custom Identity</span>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <Label className="text-xs">Email Address</Label>
                <Input
                  placeholder="user@example.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="h-9 text-xs mt-1"
                />
              </div>

              <div>
                <Label className="text-xs">Full Name</Label>
                <Input
                  placeholder="John Doe"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="h-9 text-xs mt-1"
                />
              </div>

              <div>
                <Label className="text-xs mb-1 block">Role</Label>
                <div className="flex gap-2">
                  {(['contributor', 'reader', 'admin'] as const).map((r) => (
                    <Button
                      key={r}
                      type="button"
                      variant={selectedRole === r ? 'default' : 'outline'}
                      size="sm"
                      className="capitalize text-xs flex-1 h-8"
                      onClick={() => setSelectedRole(r)}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                className="w-full h-9 mt-2 text-xs font-semibold gap-2"
                onClick={() => handleDevLoginSubmit(customEmail, customName, selectedRole)}
                disabled={loading}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loading ? 'Logging in...' : 'Sign In with Custom Dev Profile'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

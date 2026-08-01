import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { generateAppToken, revokeAppToken } from '../lib/api';
import { User } from '../types';
import { KeyRound, Copy, Check, Trash2, Cpu, Sparkles, Terminal, Code2 } from 'lucide-react';
import { toast } from 'sonner';

interface MCPTokenModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onUserUpdate: (updatedUser: User) => void;
}

export const MCPTokenModal: React.FC<MCPTokenModalProps> = ({ open, onOpenChange, user, onUserUpdate }) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const appToken = user.app_token || '';

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const newToken = await generateAppToken();
      onUserUpdate({ ...user, app_token: newToken });
      toast.success('New Application Token generated successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate application token');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async () => {
    setLoading(true);
    try {
      await revokeAppToken();
      onUserUpdate({ ...user, app_token: '' });
      toast.success('Application token revoked');
    } catch (err: any) {
      toast.error(err.message || 'Failed to revoke application token');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!appToken) return;
    navigator.clipboard.writeText(appToken);
    setCopied(true);
    toast.success('Token copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const mcpConfigJson = `{
  "mcpServers": {
    "blogging-site": {
      "url": "${window.location.origin}/api/mcp",
      "headers": {
        "Authorization": "Bearer ${appToken || 'YOUR_APP_TOKEN'}"
      }
    }
  }
}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl border-border/40 bg-background/95 backdrop-blur-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                MCP Application Authorization
                <Badge variant="outline" className="border-purple-500/40 text-purple-400 text-[10px]">
                  Model Context Protocol
                </Badge>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Generate an application token to authorize AI assistants (Claude, Cursor, Antigravity) to search and manage your blogs via MCP.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Token display box */}
          <div className="p-4 rounded-xl border border-border/50 bg-muted/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                <KeyRound className="w-4 h-4 text-purple-400" /> Current Application Token
              </span>
              {appToken && (
                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 text-[10px]">Active</Badge>
              )}
            </div>

            {appToken ? (
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={appToken}
                  className="font-mono text-xs h-9 bg-background/70 border-border/60"
                />
                <Button size="sm" variant="outline" onClick={handleCopy} className="h-9 px-3 gap-1.5 shrink-0">
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground py-2 italic">
                No active application token found. Click below to generate one.
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5 h-8 font-medium"
                onClick={handleGenerate}
                disabled={loading}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {appToken ? 'Regenerate Token' : 'Generate Application Token'}
              </Button>
              {appToken && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="text-xs gap-1.5 h-8 font-medium"
                  onClick={handleRevoke}
                  disabled={loading}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Revoke Token
                </Button>
              )}
            </div>
          </div>

          {/* Configuration snippet guide */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-primary" /> MCP Server Client Configuration
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Add this JSON snippet to your AI assistant's MCP configuration file (e.g. <code>claude_desktop_config.json</code> or Antigravity MCP settings):
            </p>
            <div className="relative rounded-xl overflow-hidden border border-border/60 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-200">
              <pre className="overflow-x-auto">{mcpConfigJson}</pre>
            </div>
          </div>

          {/* Capabilities summary */}
          <div className="p-3.5 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-1.5">
            <div className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
              <Terminal className="w-4 h-4" /> Available MCP Tools for AI
            </div>
            <ul className="text-[11px] text-muted-foreground space-y-1 list-disc list-inside">
              <li><strong className="text-foreground">search_blogs</strong>: Search public & private blogs by keyword query</li>
              <li><strong className="text-foreground">write_blog</strong>: Create and publish new blog posts on your behalf</li>
              <li><strong className="text-foreground">update_blog</strong>: Modify existing titles, contents, or tags</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

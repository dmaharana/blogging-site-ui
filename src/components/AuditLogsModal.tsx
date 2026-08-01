import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { fetchAuditLogs, AuditLog } from '../lib/api';
import { ShieldCheck, RefreshCw, Cpu, Globe, Activity, Clock, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface AuditLogsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AuditLogsModal: React.FC<AuditLogsModalProps> = ({ open, onOpenChange }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await fetchAuditLogs();
      setLogs(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadLogs();
    }
  }, [open]);

  const getActionBadge = (action: string) => {
    if (action.startsWith('MCP_')) {
      return (
        <Badge variant="outline" className="border-purple-500/40 text-purple-300 bg-purple-500/10 text-[10px] gap-1">
          <Cpu className="w-3 h-3" /> {action}
        </Badge>
      );
    }
    if (action.startsWith('BLOG_')) {
      return (
        <Badge variant="outline" className="border-emerald-500/40 text-emerald-300 bg-emerald-500/10 text-[10px]">
          {action}
        </Badge>
      );
    }
    if (action.startsWith('USER_')) {
      return (
        <Badge variant="outline" className="border-blue-500/40 text-blue-300 bg-blue-500/10 text-[10px]">
          {action}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="text-[10px]">
        {action}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl border-border/40 bg-background/95 backdrop-blur-xl shadow-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-3 border-b border-border/50 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  System Audit Logs
                  <Badge variant="default" className="bg-emerald-600 text-white text-[10px]">
                    <ShieldCheck className="w-3 h-3 mr-1" /> Admin Panel
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Security & action audit trail recorded in SQLite database
                </DialogDescription>
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1.5 border-border/60"
              onClick={loadLogs}
              disabled={loading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </DialogHeader>

        {/* Logs Table Container */}
        <div className="flex-1 overflow-y-auto py-2 pr-1 space-y-2">
          {loading && logs.length === 0 ? (
            <div className="text-center py-12 text-xs text-muted-foreground animate-pulse">
              Loading audit log records from SQLite database...
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-xs text-muted-foreground">
              No audit log entries recorded yet.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    {getActionBadge(log.action)}
                    <Badge variant="secondary" className="text-[10px] font-mono px-2 py-0 bg-background/60">
                      {log.source === 'mcp' ? (
                        <span className="flex items-center gap-1 text-purple-300">
                          <Cpu className="w-2.5 h-2.5" /> MCP Server
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-blue-300">
                          <Globe className="w-2.5 h-2.5" /> Web UI
                        </span>
                      )}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span>{log.created_at ? format(new Date(log.created_at), 'PPpp') : 'Recent'}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 flex-wrap gap-2 text-muted-foreground">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <UserIcon className="w-3 h-3 text-primary" />
                    <span>{log.user_email}</span>
                  </div>
                  {log.resource && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Resource: {log.resource}
                    </span>
                  )}
                  {log.ip_address && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      IP: {log.ip_address}
                    </span>
                  )}
                </div>

                {log.details && (
                  <div className="pt-1 font-mono text-[10px] text-muted-foreground/80 bg-background/50 p-2 rounded-lg border border-border/30 overflow-x-auto">
                    {log.details}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

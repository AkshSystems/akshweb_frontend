import { useEffect, useState } from "react";
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Typography, Alert, CircularProgress, 
  Tooltip, Stack, Link
} from "@mui/material";
import { 
  Visibility as ViewIcon, Email as ReplyIcon, Refresh as RefreshIcon,
  CheckCircle as SentIcon
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { api } from "../../services/api.js";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export default function ViewContacts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewing, setViewing] = useState(null); // Document to view
  const [replying, setReplying] = useState(null); // Document to reply to
  
  // Reply form state
  const [replySubject, setReplySubject] = useState("Re: Your enquiry — Aksh Systems");
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("contacts");
      setItems(Array.isArray(data) ? data : (data?.data ?? []));
      setError(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleOpenView = (doc) => {
    setViewing(doc);
    setReplying(null);
  };

  const handleOpenReply = (doc) => {
    setReplying(doc);
    setViewing(null);
    setReplyBody("");
    setSendResult(null);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSending(true);
    try {
      await api.post(`contacts/${replying._id}/reply`, { 
        subject: replySubject, 
        body: replyBody 
      });
      setSendResult("success");
      setTimeout(() => setReplying(null), 2000);
    } catch (err) {
      setSendResult(err.response?.data?.error || err.message);
    } finally {
      setSending(false);
    }
  };

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: '2-digit', minute: '2-digit' }) : "—";

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1F2937' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Contacts ({items.length})</Typography>
        <Button 
          startIcon={<RefreshIcon sx={loading ? { animation: `${spin} 1s linear infinite` } : {}} />} 
          onClick={load} 
          variant="outlined" 
          size="small"
          sx={{ 
            borderColor: '#00D4FF', 
            color: '#00D4FF', 
            '&:hover': { 
              borderColor: '#00B8DE', 
              backgroundColor: 'rgba(0, 212, 255, 0.05)' 
            } 
          }}
        >
          Sync
        </Button>
      </Box>

      <Box sx={{ px: 3, pt: 2.5 }}>
        <Alert 
          severity="info" 
          sx={{ 
            borderRadius: 2,
            bgcolor: 'rgba(0, 212, 255, 0.08)',
            color: '#00D4FF',
            border: '1px solid rgba(0, 212, 255, 0.15)',
            '& .MuiAlert-icon': { color: '#00D4FF' }
          }}
        >
          <strong>Auto-acknowledgement active.</strong> Branded receipts are sent instantly. Use the reply tool below for personalized follow-ups.
        </Alert>
      </Box>

      {error && <Alert severity="error" sx={{ m: 2, borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{error}</Alert>}

      <TableContainer sx={{ bgcolor: 'transparent', maxWidth: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#0D1117' }}>
            <TableRow>
              <TableCell>From</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Received</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><CircularProgress size={30} /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No messages yet.</Typography></TableCell></TableRow>
            ) : items.map((doc) => (
              <TableRow key={doc._id} hover>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.name}</TableCell>
                <TableCell><Link href={`mailto:${doc.email}`} underline="hover" sx={{ color: '#00D4FF', '&:hover': { color: '#00B8DE' } }}>{doc.email}</Link></TableCell>
                <TableCell sx={{ color: 'text.primary', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.subject || '—'}
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{fmtDate(doc.createdAt)}</TableCell>
                <TableCell align="right">
                  <Tooltip title="View Message">
                    <IconButton 
                      onClick={() => handleOpenView(doc)} 
                      size="small"
                      sx={{ color: '#00D4FF', mr: 0.5, '&:hover': { backgroundColor: 'rgba(0, 212, 255, 0.08)' } }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Reply">
                    <IconButton 
                      onClick={() => handleOpenReply(doc)} 
                      size="small" 
                      sx={{ color: '#00D4FF', '&:hover': { backgroundColor: 'rgba(0, 212, 255, 0.08)' } }}
                    >
                      <ReplyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Message Dialog */}
      <Dialog open={!!viewing} onClose={() => setViewing(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ bgcolor: '#0D1117', borderBottom: '1px solid #1F2937', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Message from {viewing?.name}</span>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{fmtDate(viewing?.createdAt)}</Typography>
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#111827', pt: 3, pb: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Subject</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>{viewing?.subject || 'No Subject'}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Message</Typography>
              <Typography variant="body2" sx={{ 
                p: 2.5, 
                bgcolor: '#0D1117', 
                borderRadius: 2, 
                border: '1px solid #1F2937', 
                whiteSpace: 'pre-wrap', 
                wordBreak: 'break-all',
                color: 'text.primary',
                lineHeight: 1.6
              }}>
                {viewing?.message}
              </Typography>
            </Box>
            {viewing?.phone && (
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Callback Phone</Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>{viewing.phone}</Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#0D1117', borderTop: '1px solid #1F2937' }}>
          <Button onClick={() => setViewing(null)} sx={{ color: '#6B7280' }}>Close</Button>
          <Button 
            variant="contained" 
            startIcon={<ReplyIcon />} 
            onClick={() => handleOpenReply(viewing)}
            sx={{ backgroundColor: '#00D4FF', color: '#080B12', fontWeight: 700, '&:hover': { backgroundColor: '#00B8DE' } }}
          >
            Compose Reply
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reply Dialog */}
      <Dialog open={!!replying} onClose={() => setReplying(null)} fullWidth maxWidth="md">
        <form method="post" onSubmit={handleSendReply}>
          <DialogTitle sx={{ bgcolor: '#0D1117', borderBottom: '1px solid #1F2937', fontWeight: 700 }}>
            Reply to {replying?.name}
          </DialogTitle>
          <DialogContent sx={{ bgcolor: '#111827', pt: 3, pb: 3 }}>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              {sendResult === "success" && <Alert severity="success" icon={<SentIcon />} sx={{ borderRadius: 2 }}>Email transmission successful.</Alert>}
              {sendResult && sendResult !== "success" && <Alert severity="error" sx={{ borderRadius: 2 }}>{sendResult}</Alert>}
              
              <Box sx={{ p: 2, bgcolor: '#0D1117', borderRadius: 2, borderLeft: '3px solid #00D4FF', borderTop: '1px solid #1F2937', borderRight: '1px solid #1F2937', borderBottom: '1px solid #1F2937', opacity: 0.85 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1, fontWeight: 700, letterSpacing: '0.05em' }}>ORIGINAL MESSAGE</Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', whiteSpace: 'pre-wrap' }}>{replying?.message}</Typography>
              </Box>

              <TextField 
                fullWidth label="Subject" required variant="filled"
                value={replySubject} onChange={e => setReplySubject(e.target.value)} 
              />
              <TextField 
                fullWidth label="Your Message" required multiline rows={8} variant="filled"
                placeholder={`Hi ${replying?.name}, thank you for your enquiry...`}
                value={replyBody} onChange={e => setReplyBody(e.target.value)} 
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                This will send a branded HTML email to <strong>{replying?.email}</strong>.
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#0D1117', borderTop: '1px solid #1F2937' }}>
            <Button onClick={() => setReplying(null)} sx={{ color: '#6B7280' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={sending || sendResult === "success"} sx={{ backgroundColor: '#00D4FF', color: '#080B12', fontWeight: 700, '&:hover': { backgroundColor: '#00B8DE' } }}>
              {sending ? <CircularProgress size={20} color="inherit" /> : "Send Email"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}


import { useEffect, useState } from "react";
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, Typography, Alert, CircularProgress, 
  Tooltip, Stack, Link
} from "@mui/material";
import { 
  Visibility as ViewIcon, Refresh as RefreshIcon,
  Delete as DeleteIcon, OpenInNew as LaunchIcon
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { api } from "../../services/api.js";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export default function ViewApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewing, setViewing] = useState(null); // Application to view
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("applications");
      setItems(Array.isArray(data) ? data : (data?.data ?? []));
      setError(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) return;
    setDeletingId(id);
    setDeleteError(null);
    try {
      await api.delete(`applications/${id}`);
      setItems(items.filter(item => item._id !== id));
      if (viewing?._id === id) setViewing(null);
    } catch (err) {
      setDeleteError(err.response?.data?.error || err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: '2-digit', minute: '2-digit' }) : "—";

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1F2937' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Applications ({items.length})</Typography>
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

      {error && <Alert severity="error" sx={{ m: 2, borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{error}</Alert>}
      {deleteError && <Alert severity="error" sx={{ m: 2, borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{deleteError}</Alert>}

      <TableContainer sx={{ bgcolor: 'transparent', maxWidth: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#0D1117' }}>
            <TableRow>
              <TableCell>Candidate</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Position</TableCell>
              <TableCell>Applied On</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><CircularProgress size={30} /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No applications yet.</Typography></TableCell></TableRow>
            ) : items.map((doc) => (
              <TableRow key={doc._id} hover>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.name}</TableCell>
                <TableCell><Link href={`mailto:${doc.email}`} underline="hover" sx={{ color: '#00D4FF', '&:hover': { color: '#00B8DE' } }}>{doc.email}</Link></TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#00D4FF' }}>
                  {doc.jobId?.title || "Unknown Position"}
                </TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{fmtDate(doc.createdAt)}</TableCell>
                <TableCell align="right">
                  <Tooltip title="View Application">
                    <IconButton 
                      onClick={() => setViewing(doc)} 
                      size="small"
                      sx={{ color: '#00D4FF', mr: 0.5, '&:hover': { backgroundColor: 'rgba(0, 212, 255, 0.08)' } }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Application">
                    <IconButton 
                      onClick={() => handleDelete(doc._id)} 
                      size="small" 
                      sx={{ color: '#FF2D2D', '&:hover': { backgroundColor: 'rgba(255, 45, 45, 0.08)' } }}
                      disabled={deletingId === doc._id}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Application Dialog */}
      <Dialog open={!!viewing} onClose={() => setViewing(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ bgcolor: '#0D1117', borderBottom: '1px solid #1F2937', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Application from {viewing?.name}</span>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{fmtDate(viewing?.createdAt)}</Typography>
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#111827', pt: 3, pb: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Position Applied For</Typography>
              <Typography variant="body1" sx={{ fontWeight: 700, color: '#00D4FF' }}>
                {viewing?.jobId?.title || "Unknown Position"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Email Address</Typography>
              <Typography variant="body1">
                <Link href={`mailto:${viewing?.email}`} underline="hover" sx={{ color: '#00D4FF', '&:hover': { color: '#00B8DE' } }}>{viewing?.email}</Link>
              </Typography>
            </Box>
            {viewing?.phone && (
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Phone Number</Typography>
                <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 600 }}>{viewing.phone}</Typography>
              </Box>
            )}
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1, fontWeight: 600 }}>Resume / Portfolio Link</Typography>
              <Button 
                href={viewing?.resumeUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                variant="contained" 
                size="small"
                startIcon={<LaunchIcon />}
                sx={{ 
                  backgroundColor: '#00D4FF', 
                  color: '#080B12', 
                  fontWeight: 700, 
                  px: 2.5,
                  py: 1,
                  '&:hover': { backgroundColor: '#00B8DE' } 
                }}
              >
                View Resume / CV
              </Button>
            </Box>
            {viewing?.coverLetter && (
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>Cover Letter / Message</Typography>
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
                  {viewing.coverLetter}
                </Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#0D1117', borderTop: '1px solid #1F2937' }}>
          <Button onClick={() => setViewing(null)} sx={{ color: '#6B7280' }}>Close</Button>
          <Button 
            variant="outlined" 
            color="error" 
            startIcon={<DeleteIcon />} 
            disabled={deletingId === viewing?._id}
            onClick={() => handleDelete(viewing?._id)}
            sx={{ 
              borderColor: '#FF2D2D', 
              color: '#FF2D2D', 
              '&:hover': { 
                borderColor: '#E02424', 
                backgroundColor: 'rgba(255, 45, 45, 0.05)' 
              } 
            }}
          >
            Delete Application
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


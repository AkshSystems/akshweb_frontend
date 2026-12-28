import { useEffect, useState } from "react";
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Switch, FormControlLabel, Typography, 
  Alert, CircularProgress, Tooltip, Stack, Chip, Rating, Avatar
} from "@mui/material";
import { 
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, 
  Refresh as RefreshIcon, Star as StarIcon
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { api } from "../../services/api.js";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const EMPTY = { name: "", role: "", company: "", content: "", rating: 5, avatarUrl: "", featured: false };

export default function ManageTestimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(null);
  const [delTarget, setDelTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("testimonials");
      setItems(Array.isArray(data) ? data : (data?.data ?? []));
      setError(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleOpen = (doc = null) => {
    if (doc) {
      setForm({ 
        ...doc, 
        role: doc.role || "", 
        company: doc.company || "",
        rating: doc.rating ?? 5,
        avatarUrl: doc.avatarUrl || ""
      });
      setModal(doc);
    } else {
      setForm(EMPTY);
      setModal("add");
    }
    setSaveErr(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveErr(null);
    try {
      if (modal === "add") await api.post("testimonials", form);
      else await api.patch(`testimonials/${modal._id}`, form);
      load();
      setModal(null);
    } catch (err) {
      setSaveErr(err.response?.data?.error || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`testimonials/${delTarget._id}`);
      load();
      setDelTarget(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dedfdd' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Testimonials ({items.length})</Typography>
        <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
          <Button 
            startIcon={<RefreshIcon sx={loading ? { animation: `${spin} 1s linear infinite` } : {}} />} 
            onClick={load} 
            variant="outlined" 
            size="small"
            sx={{ 
              borderColor: '#d31920', 
              color: '#d31920', 
              '&:hover': { 
                borderColor: '#ae1017', 
                backgroundColor: 'rgba(211, 25, 32, 0.05)' 
              } 
            }}
          >
            Sync
          </Button>
          <Button 
            startIcon={<AddIcon />} 
            onClick={() => handleOpen()} 
            variant="contained" 
            size="small"
            sx={{ 
              backgroundColor: '#d31920', 
              color: '#ffffff', 
              fontWeight: 700, 
              '&:hover': { 
                backgroundColor: '#ae1017' 
              } 
            }}
          >
            Add New
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ m: 2, borderRadius: 2, border: '1px solid #c51e25', backgroundColor: 'rgba(197, 30, 37, 0.05)', color: '#c51e25' }}>{error}</Alert>}

      <TableContainer sx={{ bgcolor: 'transparent', maxWidth: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#f7f6f3' }}>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Role / Company</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Featured</TableCell>
              <TableCell>Excerpt</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><CircularProgress size={30} /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No testimonials found.</Typography></TableCell></TableRow>
            ) : items.map((doc) => (
              <TableRow key={doc._id} hover>
                <TableCell>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar 
                      src={doc.avatarUrl} 
                      sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: 'rgba(211, 25, 32, 0.1)', 
                        color: '#d31920', 
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        border: '1px solid rgba(211, 25, 32, 0.2)'
                      }}
                    >
                      {doc.name ? doc.name.charAt(0) : '?'}
                    </Avatar>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.name}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ color: 'text.primary' }}>{[doc.role, doc.company].filter(Boolean).join(" · ") || '—'}</TableCell>
                <TableCell>
                  <Rating 
                    value={doc.rating || 0} 
                    readOnly 
                    size="small" 
                    sx={{ color: '#985b05' }}
                    emptyIcon={<StarIcon style={{ opacity: 0.2, color: '#606773' }} fontSize="inherit" />}
                  />
                </TableCell>
                <TableCell>
                  {doc.featured ? (
                    <Chip 
                      label="Featured" 
                      size="small" 
                      sx={{ 
                        bgcolor: 'rgba(211, 25, 32, 0.1)', 
                        color: '#d31920', 
                        border: '1px solid rgba(211, 25, 32, 0.2)',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        height: '20px'
                      }} 
                    />
                  ) : (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>Standard</Typography>
                  )}
                </TableCell>
                <TableCell sx={{ 
                  maxWidth: 200, 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis', 
                  whiteSpace: 'nowrap',
                  fontSize: '0.8rem',
                  color: 'text.secondary'
                }}>
                  {doc.content}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton 
                      onClick={() => handleOpen(doc)} 
                      size="small"
                      sx={{ color: '#d31920', mr: 0.5, '&:hover': { backgroundColor: 'rgba(211, 25, 32, 0.08)' } }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton 
                      onClick={() => setDelTarget(doc)} 
                      size="small" 
                      sx={{ color: '#c51e25', '&:hover': { backgroundColor: 'rgba(197, 30, 37, 0.08)' } }}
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

      {/* Add/Edit Dialog */}
      <Dialog open={!!modal} onClose={() => setModal(null)} fullWidth maxWidth="sm">
        <form method="post" onSubmit={handleSubmit}>
          <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>
            {modal === "add" ? "New Testimonial" : "Edit Testimonial"}
          </DialogTitle>
          <DialogContent sx={{ bgcolor: '#ffffff', pt: 3, pb: 3 }}>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              {saveErr && <Alert severity="error" sx={{ borderRadius: 2, border: '1px solid #c51e25', backgroundColor: 'rgba(197, 30, 37, 0.05)', color: '#c51e25' }}>{saveErr}</Alert>}
              <TextField 
                required fullWidth label="Client Name" variant="filled"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} 
              />
              <Stack direction="row" spacing={2}>
                <TextField 
                  fullWidth label="Role" placeholder="CEO / Manager" variant="filled"
                  value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} 
                />
                <TextField 
                  fullWidth label="Company" variant="filled"
                  value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} 
                />
              </Stack>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#f7f6f3', p: 2, borderRadius: 2, border: '1px solid #dedfdd' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>Rating</Typography>
                <Rating 
                  value={form.rating} 
                  onChange={(_, val) => setForm({ ...form, rating: val })} 
                  sx={{ color: '#985b05' }}
                  emptyIcon={<StarIcon style={{ opacity: 0.2, color: '#606773' }} fontSize="inherit" />}
                />
              </Box>
              <TextField 
                fullWidth label="Avatar URL" type="url" helperText="Use a company-hosted image or a public AKSH Supabase Storage URL." placeholder="https://..." variant="filled"
                value={form.avatarUrl} onChange={e => setForm({ ...form, avatarUrl: e.target.value })} 
              />
              <TextField 
                required fullWidth label="Content" multiline rows={4} variant="filled"
                value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} 
              />
              <FormControlLabel 
                control={<Switch checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} color="primary" />}
                label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Feature this testimonial</Typography>}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#f7f6f3', borderTop: '1px solid #dedfdd' }}>
            <Button onClick={() => setModal(null)} sx={{ color: '#606773' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ backgroundColor: '#d31920', color: '#ffffff', fontWeight: 700, '&:hover': { backgroundColor: '#ae1017' } }}>
              {saving ? <CircularProgress size={20} color="inherit" /> : "Save Testimonial"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!delTarget} onClose={() => setDelTarget(null)}>
        <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>Confirm Delete</DialogTitle>
        <DialogContent sx={{ p: 3, pt: 4, bgcolor: '#ffffff' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete testimonial from <strong>{delTarget?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f7f6f3', borderTop: '1px solid #dedfdd' }}>
          <Button onClick={() => setDelTarget(null)} sx={{ color: '#606773' }}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ backgroundColor: '#c51e25', color: '#ffffff', fontWeight: 700, '&:hover': { backgroundColor: '#a81118' } }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


import { useEffect, useState } from "react";
import { 
  Box, Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Switch, FormControlLabel, Typography, 
  Alert, CircularProgress, Tooltip, Stack, Chip, Grid
} from "@mui/material";
import { 
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, 
  Refresh as RefreshIcon
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { api } from "../../services/api.js";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const EMPTY = { title: "", summary: "", description: "", icon: "", sortOrder: 0, isActive: true };

export default function ManageServices() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null); // "add" | {doc}
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(null);
  const [delTarget, setDelTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("services?admin=true");
      setItems(Array.isArray(data) ? data : []);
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
      setForm({ ...doc, summary: doc.summary || "" });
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
      if (modal === "add") await api.post("services", form);
      else await api.patch(`services/${modal._id}`, form);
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
      await api.delete(`services/${delTarget._id}`);
      load();
      setDelTarget(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  const handleToggleActive = async (doc) => {
    try {
      await api.patch(`services/${doc._id}`, { isActive: !doc.isActive });
      setItems(prev => prev.map(item => item._id === doc._id ? { ...item, isActive: !item.isActive } : item));
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—";

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dedfdd' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Services ({items.length})</Typography>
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

      <Box sx={{ p: { xs: 1.5, sm: 3 }, flexGrow: 1, overflow: 'auto' }}>
        {loading && items.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress size={30} /></Box>
        ) : items.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No services found.</Typography></Box>
        ) : (
          <Grid container spacing={3}>
            {items.map((doc) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={doc._id}>
                <Paper sx={{ 
                  p: 3, 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 2,
                  bgcolor: '#ffffff',
                  border: '1px solid #dedfdd',
                  borderRadius: '16px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    borderColor: 'rgba(211, 25, 32, 0.3)',
                    boxShadow: '0 8px 30px rgba(23, 28, 36, 0.08)',
                    transform: 'translateY(-2px)'
                  }
                }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <Box sx={{ 
                        width: 48, 
                        height: 48, 
                        borderRadius: '12px', 
                        bgcolor: 'rgba(211, 25, 32, 0.08)', 
                        border: '1px solid rgba(211, 25, 32, 0.15)',
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontSize: '1.75rem',
                        flexShrink: 0
                      }}>
                        {doc.icon || '🛠️'}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                          {doc.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Chip 
                            label={doc.isActive ? "Active" : "Inactive"} 
                            size="small" 
                            sx={{ 
                              bgcolor: doc.isActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)', 
                              color: doc.isActive ? '#087449' : '#606773', 
                              border: doc.isActive ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(107, 114, 128, 0.2)',
                              fontWeight: 600,
                              fontSize: '0.7rem',
                              height: '20px'
                            }} 
                          />
                        </Box>
                      </Box>
                    </Box>
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleOpen(doc)} size="small" sx={{ color: '#d31920', '&:hover': { bgcolor: 'rgba(211, 25, 32, 0.08)' } }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => setDelTarget(doc)} size="small" sx={{ color: '#c51e25', '&:hover': { bgcolor: 'rgba(197, 30, 37, 0.08)' } }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>

                  <Typography variant="body2" sx={{ 
                    color: 'text.secondary', 
                    fontSize: '0.85rem',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    height: '4.5em',
                    textOverflow: 'ellipsis'
                  }}>
                    {doc.summary || doc.description || "No summary provided."}
                  </Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #dedfdd', pt: 2, mt: 'auto' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>Status:</Typography>
                      <Switch 
                        size="small" 
                        checked={doc.isActive} 
                        onChange={() => handleToggleActive(doc)} 
                        color="primary"
                      />
                    </Box>
                    <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Order: <strong>{doc.sortOrder}</strong></Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Created: <strong>{fmtDate(doc.createdAt)}</strong></Typography>
                    </Stack>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={!!modal} onClose={() => setModal(null)} fullWidth maxWidth="sm">
        <form method="post" onSubmit={handleSubmit}>
          <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>
            {modal === "add" ? "New Service" : "Edit Service"}
          </DialogTitle>
          <DialogContent sx={{ bgcolor: '#ffffff', pt: 3, pb: 3 }}>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              {saveErr && <Alert severity="error" sx={{ borderRadius: 2, border: '1px solid #c51e25', backgroundColor: 'rgba(197, 30, 37, 0.05)', color: '#c51e25' }}>{saveErr}</Alert>}
              <TextField 
                fullWidth label="Title" required variant="filled"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} 
              />
              <Stack direction="row" spacing={2}>
                <TextField 
                  label="Icon" placeholder="🚀" variant="filled" fullWidth
                  value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} 
                />
                <TextField 
                  label="Sort Order" type="number" variant="filled" fullWidth
                  value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: Number(e.target.value) })} 
                />
              </Stack>
              <TextField 
                fullWidth label="Summary" multiline rows={2} variant="filled"
                value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })} 
              />
              <TextField 
                fullWidth label="Description" required multiline rows={4} variant="filled"
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} 
              />
              <FormControlLabel 
                control={<Switch checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} color="primary" />}
                label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Active Status</Typography>}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#f7f6f3', borderTop: '1px solid #dedfdd' }}>
            <Button onClick={() => setModal(null)} sx={{ color: '#606773' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ backgroundColor: '#d31920', color: '#ffffff', fontWeight: 700, '&:hover': { backgroundColor: '#ae1017' } }}>
              {saving ? <CircularProgress size={20} color="inherit" /> : "Save Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!delTarget} onClose={() => setDelTarget(null)}>
        <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>Confirm Delete</DialogTitle>
        <DialogContent sx={{ p: 3, pt: 4, bgcolor: '#ffffff' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete <strong>{delTarget?.title}</strong>? This action cannot be undone.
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


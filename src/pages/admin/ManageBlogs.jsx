import { useEffect, useState } from "react";
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Switch, FormControlLabel, Typography, 
  Alert, CircularProgress, Tooltip, Stack, Chip, Checkbox
} from "@mui/material";
import { 
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, 
  Refresh as RefreshIcon, Public as PublicIcon, 
  EditNote as DraftIcon
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { api } from "../../services/api.js";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const EMPTY = { title: "", content: "", excerpt: "", author: "", coverImageUrl: "", tags: "", published: false };

export default function ManageBlogs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  
  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDelOpen, setBulkDelOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("blogs?admin=true");
      setItems(Array.isArray(data) ? data : (data?.data ?? []));
      setError(null);
      setSelectedIds([]); // Clear selection on reload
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
        excerpt: doc.excerpt || "", 
        author: doc.author || "", 
        coverImageUrl: doc.coverImageUrl || "",
        tags: (doc.tags || []).join(", ")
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
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    };
    try {
      if (modal === "add") await api.post("blogs", payload);
      else await api.patch(`blogs/${modal._id}`, payload);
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
      await api.delete(`blogs/${delTarget._id}`);
      load();
      setDelTarget(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  const handleBulkDelete = async () => {
    setSaving(true);
    try {
      await Promise.all(selectedIds.map(id => api.delete(`blogs/${id}`)));
      setSelectedIds([]);
      setBulkDelOpen(false);
      load();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
      setBulkDelOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(items.map(item => item._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—";

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dedfdd' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Blogs ({items.length})</Typography>
        <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap" alignItems="center">
          {selectedIds.length > 0 && (
            <Button
              startIcon={<DeleteIcon />}
              onClick={() => setBulkDelOpen(true)}
              variant="contained"
              size="small"
              sx={{
                backgroundColor: '#c51e25',
                color: 'white',
                fontWeight: 700,
                '&:hover': { backgroundColor: '#a81118' }
              }}
            >
              Delete Selected ({selectedIds.length})
            </Button>
          )}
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
              <TableCell padding="checkbox">
                <Checkbox
                  color="primary"
                  indeterminate={selectedIds.length > 0 && selectedIds.length < items.length}
                  checked={items.length > 0 && selectedIds.length === items.length}
                  onChange={handleSelectAll}
                  sx={{ color: '#606773', '&.Mui-checked': { color: '#d31920' }, '&.MuiCheckbox-indeterminate': { color: '#d31920' } }}
                />
              </TableCell>
              <TableCell sx={{ width: 80 }}>Cover</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Tags</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow><TableCell colSpan={8} align="center" sx={{ py: 8 }}><CircularProgress size={30} /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={8} align="center" sx={{ py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No blog posts found.</Typography></TableCell></TableRow>
            ) : items.map((doc) => {
              const isSelected = selectedIds.includes(doc._id);
              return (
                <TableRow key={doc._id} hover selected={isSelected}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isSelected}
                      onChange={() => handleSelectOne(doc._id)}
                      sx={{ color: '#606773', '&.Mui-checked': { color: '#d31920' } }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ 
                      width: 48, 
                      height: 32, 
                      borderRadius: '4px', 
                      bgcolor: '#f7f6f3', 
                      border: '1px solid #dedfdd', 
                      overflow: 'hidden', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      {doc.coverImageUrl ? (
                        <img src={doc.coverImageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Typography sx={{ color: 'text.secondary', fontSize: '9px', fontWeight: 600 }}>NO IMG</Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: 'text.primary', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.title}
                  </TableCell>
                  <TableCell sx={{ color: 'text.primary' }}>{doc.author || '—'}</TableCell>
                  <TableCell>
                    <Chip 
                      size="small" 
                      icon={doc.published ? <PublicIcon sx={{ fontSize: '14px !important', color: '#d31920 !important' }} /> : <DraftIcon sx={{ fontSize: '14px !important', color: '#985b05 !important' }} />}
                      label={doc.published ? "Published" : "Draft"}
                      sx={{ 
                        bgcolor: doc.published ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                        color: doc.published ? '#087449' : '#985b05', 
                        border: doc.published ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)',
                        fontWeight: 600,
                        fontSize: '0.7rem'
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {(doc.tags || []).join(", ") || '—'}
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{fmtDate(doc.createdAt)}</TableCell>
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
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={!!modal} onClose={() => setModal(null)} fullWidth maxWidth="md">
        <form method="post" onSubmit={handleSubmit}>
          <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>
            {modal === "add" ? "New Blog Post" : "Edit Blog Post"}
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
                  fullWidth label="Author" variant="filled"
                  value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} 
                />
                <TextField 
                  fullWidth label="Tags (comma separated)" placeholder="react, news" variant="filled"
                  value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} 
                />
              </Stack>
              <TextField 
                fullWidth label="Excerpt" multiline rows={2} variant="filled" helperText="Brief summary for listings"
                value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} 
              />
              <TextField 
                fullWidth label="Cover Image URL" type="url" helperText="Use a company-hosted image or a public AKSH Supabase Storage URL." variant="filled"
                value={form.coverImageUrl} onChange={e => setForm({ ...form, coverImageUrl: e.target.value })} 
              />
              <TextField 
                fullWidth label="Content" required multiline rows={10} variant="filled"
                value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} 
              />
              <FormControlLabel 
                control={<Switch checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} color="primary" />}
                label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Published</Typography>}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#f7f6f3', borderTop: '1px solid #dedfdd' }}>
            <Button onClick={() => setModal(null)} sx={{ color: '#606773' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ backgroundColor: '#d31920', color: '#ffffff', fontWeight: 700, '&:hover': { backgroundColor: '#ae1017' } }}>
              {saving ? <CircularProgress size={20} color="inherit" /> : "Publish / Save"}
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
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ backgroundColor: '#c51e25', color: 'white', fontWeight: 700, '&:hover': { backgroundColor: '#a81118' } }}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Confirmation */}
      <Dialog open={bulkDelOpen} onClose={() => setBulkDelOpen(false)}>
        <DialogTitle sx={{ bgcolor: '#f7f6f3', borderBottom: '1px solid #dedfdd', fontWeight: 700 }}>Confirm Bulk Delete</DialogTitle>
        <DialogContent sx={{ p: 3, pt: 4, bgcolor: '#ffffff' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete <strong>{selectedIds.length}</strong> selected blog posts? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#f7f6f3', borderTop: '1px solid #dedfdd' }}>
          <Button onClick={() => setBulkDelOpen(false)} sx={{ color: '#606773' }}>Cancel</Button>
          <Button onClick={handleBulkDelete} color="error" variant="contained" sx={{ backgroundColor: '#c51e25', color: 'white', fontWeight: 700, '&:hover': { backgroundColor: '#a81118' } }}>Delete All</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


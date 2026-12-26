import { useEffect, useState } from "react";
import { 
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Button, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Switch, FormControlLabel, Typography, 
  Alert, CircularProgress, Tooltip, Stack, Chip, MenuItem, Select, FormControl, InputLabel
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

const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract", "internship"];
const EMPLOYMENT_LABELS = { "full-time": "Full-Time", "part-time": "Part-Time", contract: "Contract", internship: "Internship" };

const EMPTY = {
  title: "", department: "", location: "", employmentType: "full-time",
  experienceRequired: "", salaryRange: "", shortDescription: "",
  description: "", requirements: "", applyUrl: "", isOpen: true,
};

export default function ManageJobs() {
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
      const { data } = await api.get("jobs?admin=true");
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
        department: doc.department || "", 
        location: doc.location || "",
        experienceRequired: doc.experienceRequired || "",
        salaryRange: doc.salaryRange || "",
        shortDescription: doc.shortDescription || "",
        requirements: (doc.requirements || []).join("\n"),
        applyUrl: doc.applyUrl || ""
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
      requirements: form.requirements ? form.requirements.split("\n").map(s => s.trim()).filter(Boolean) : [],
    };
    try {
      if (modal === "add") await api.post("jobs", payload);
      else await api.patch(`jobs/${modal._id}`, payload);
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
      if (delTarget) await api.delete(`jobs/${delTarget._id}`);
      load();
      setDelTarget(null);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    }
  };

  const getStatusChip = (doc) => {
    let label = doc.isOpen ? "Open" : "Closed";
    let color = doc.isOpen ? "#10B981" : "#FF2D2D";
    let bgcolor = doc.isOpen ? "rgba(16, 185, 129, 0.1)" : "rgba(255, 45, 45, 0.1)";
    let borderColor = doc.isOpen ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 45, 45, 0.2)";

    if (doc.status === 'draft') {
      label = "Draft";
      color = "#6B7280";
      bgcolor = "rgba(107, 114, 128, 0.1)";
      borderColor = "rgba(107, 114, 128, 0.2)";
    }

    return (
      <Chip
        size="small"
        label={label}
        sx={{
          borderRadius: '6px',
          fontWeight: 700,
          bgcolor: bgcolor,
          color: color,
          border: `1px solid ${borderColor}`,
          fontSize: '0.7rem'
        }}
      />
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: { xs: 1.5, sm: 3 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1F2937' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>Jobs ({items.length})</Typography>
        <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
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
          <Button 
            startIcon={<AddIcon />} 
            onClick={() => handleOpen()} 
            variant="contained" 
            size="small"
            sx={{ 
              backgroundColor: '#00D4FF', 
              color: '#080B12', 
              fontWeight: 700, 
              '&:hover': { 
                backgroundColor: '#00B8DE' 
              } 
            }}
          >
            Post Opening
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ m: 2, borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{error}</Alert>}

      <TableContainer sx={{ bgcolor: 'transparent', maxWidth: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#0D1117' }}>
            <TableRow>
              <TableCell>Position</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><CircularProgress size={30} /></TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center" sx={{ py: 8 }}><Typography sx={{ color: 'text.secondary' }}>No openings found.</Typography></TableCell></TableRow>
            ) : items.map((doc) => (
              <TableRow key={doc._id} hover>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.title}</TableCell>
                <TableCell sx={{ color: 'text.primary' }}>{doc.department || '—'}</TableCell>
                <TableCell>
                  <Chip 
                    size="small" 
                    label={EMPLOYMENT_LABELS[doc.employmentType]} 
                    sx={{ 
                      borderRadius: '6px', 
                      fontWeight: 600, 
                      bgcolor: 'rgba(0, 212, 255, 0.08)', 
                      color: '#00D4FF',
                      border: '1px solid rgba(0, 212, 255, 0.15)',
                      fontSize: '0.7rem'
                    }} 
                  />
                </TableCell>
                <TableCell>
                  {getStatusChip(doc)}
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton 
                      onClick={() => handleOpen(doc)} 
                      size="small"
                      sx={{ color: '#00D4FF', mr: 0.5, '&:hover': { backgroundColor: 'rgba(0, 212, 255, 0.08)' } }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton 
                      onClick={() => setDelTarget(doc)} 
                      size="small" 
                      sx={{ color: '#FF2D2D', '&:hover': { backgroundColor: 'rgba(255, 45, 45, 0.08)' } }}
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
      <Dialog open={!!modal} onClose={() => setModal(null)} fullWidth maxWidth="md">
        <form method="post" onSubmit={handleSubmit}>
          <DialogTitle sx={{ bgcolor: '#0D1117', borderBottom: '1px solid #1F2937', fontWeight: 700 }}>
            {modal === "add" ? "New Job Opening" : "Edit Job Opening"}
          </DialogTitle>
          <DialogContent sx={{ bgcolor: '#111827', pt: 3, pb: 3 }}>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              {saveErr && <Alert severity="error" sx={{ borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{saveErr}</Alert>}
              <TextField 
                required fullWidth label="Position Title" variant="filled"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} 
              />
              <Stack direction="row" spacing={2}>
                <TextField 
                  fullWidth label="Department" variant="filled"
                  value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} 
                />
                <TextField 
                  fullWidth label="Work Location" variant="filled"
                  value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} 
                />
              </Stack>
              <Stack direction="row" spacing={2}>
                <FormControl fullWidth variant="filled">
                  <InputLabel sx={{ color: 'text.secondary', '&.Mui-focused': { color: '#00D4FF' } }}>Employment Configuration</InputLabel>
                  <Select 
                    value={form.employmentType} 
                    label="Employment Configuration"
                    onChange={e => setForm({ ...form, employmentType: e.target.value })}
                    sx={{
                      backgroundColor: '#0D1117',
                      '&:hover': { backgroundColor: '#0D1117' },
                      '&.Mui-focused': { backgroundColor: '#0D1117' }
                    }}
                  >
                    {EMPLOYMENT_TYPES.map(t => <MenuItem key={t} value={t}>{EMPLOYMENT_LABELS[t]}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField 
                  fullWidth label="Experience Threshold" variant="filled"
                  value={form.experienceRequired} onChange={e => setForm({ ...form, experienceRequired: e.target.value })} 
                />
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField 
                  fullWidth label="Comp Package" variant="filled"
                  value={form.salaryRange} onChange={e => setForm({ ...form, salaryRange: e.target.value })} 
                />
                <TextField 
                  fullWidth label="External Apply Link" type="url" variant="filled"
                  value={form.applyUrl} onChange={e => setForm({ ...form, applyUrl: e.target.value })} 
                />
              </Stack>
              <TextField 
                fullWidth label="Mission / High-level Summary" variant="filled" multiline rows={2}
                value={form.shortDescription} onChange={e => setForm({ ...form, shortDescription: e.target.value })} 
              />
              <TextField 
                required fullWidth label="Comprehensive Description" variant="filled" multiline rows={6}
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} 
              />
              <TextField 
                fullWidth label="Technical Requirements (NewLine per item)" variant="filled" multiline rows={3}
                value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} 
              />
              <FormControlLabel 
                control={<Switch checked={form.isOpen} onChange={e => setForm({ ...form, isOpen: e.target.checked })} color="primary" />}
                label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Accepting active candidates</Typography>}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2, bgcolor: '#0D1117', borderTop: '1px solid #1F2937' }}>
            <Button onClick={() => setModal(null)} sx={{ color: '#6B7280' }}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ backgroundColor: '#00D4FF', color: '#080B12', fontWeight: 700, '&:hover': { backgroundColor: '#00B8DE' } }}>
              {saving ? <CircularProgress size={20} color="inherit" /> : "Commit Changes"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!delTarget} onClose={() => setDelTarget(null)}>
        <DialogTitle sx={{ bgcolor: '#0D1117', borderBottom: '1px solid #1F2937', fontWeight: 700 }}>Confirm Delete</DialogTitle>
        <DialogContent sx={{ p: 3, pt: 4, bgcolor: '#111827' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to permanently remove <strong>{delTarget?.title}</strong>? This action will archive current progress and remove it from listings.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: '#0D1117', borderTop: '1px solid #1F2937' }}>
          <Button onClick={() => setDelTarget(null)} sx={{ color: '#6B7280' }}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ backgroundColor: '#FF2D2D', color: 'white', fontWeight: 700, '&:hover': { backgroundColor: '#E02424' } }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


import { useEffect, useState } from "react";
import { 
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, 
  AppBar, Toolbar, Typography, Button, Container, Paper, 
  TextField, Alert, CircularProgress, CssBaseline, ThemeProvider, createTheme, 
  Avatar
} from "@mui/material";
import { 
  Settings, PostAdd, Comment, Work, ContactMail, Logout, 
  AccountCircle, AssignmentInd
} from "@mui/icons-material";
import { api, getAdminToken, setAdminToken } from "../services/api.js";
import ManageServices from "./admin/ManageServices.jsx";
import ManageBlogs from "./admin/ManageBlogs.jsx";
import ManageTestimonials from "./admin/ManageTestimonials.jsx";
import ManageJobs from "./admin/ManageJobs.jsx";
import ViewContacts from "./admin/ViewContacts.jsx";
import ViewApplications from "./admin/ViewApplications.jsx";

const drawerWidth = 220;

const NAV = [
  { key: "services",     label: "Services",      icon: <Settings /> },
  { key: "blogs",        label: "Blogs",          icon: <PostAdd /> },
  { key: "testimonials", label: "Testimonials",   icon: <Comment /> },
  { key: "jobs",         label: "Jobs",           icon: <Work /> },
  { key: "contacts",     label: "Contacts",       icon: <ContactMail /> },
  { key: "applications", label: "Applications",   icon: <AssignmentInd /> },
];

const SECTION_TITLES = {
  services: "Manage Services",
  blogs: "Manage Blogs",
  testimonials: "Manage Testimonials",
  jobs: "Manage Jobs",
  contacts: "Contact Submissions",
  applications: "Job Applications",
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: "#00D4FF" },     // Cyan (active accents)
    secondary: { main: "#FF2D2D" },   // Red (brand accents, hover states)
    error: { main: "#FF2D2D" },       // Red for error states
    success: { main: "#10B981" },     // Green (success states, badges)
    warning: { main: "#F59E0B" },     // Amber (star ratings, warning states)
    background: { 
      default: "#080B12",             // Deepest dark background
      paper: "#111827"                // Surface panels
    },
    divider: "#1F2937",               // Subtle border color
    text: {
      primary: "#F9FAFB",
      secondary: "#6B7280",
      disabled: "#374151"
    }
  },
  typography: {
    fontFamily: '"Inter", "Poppins", sans-serif',
    h5: { fontWeight: 700, fontSize: '24px', letterSpacing: '-0.02em', color: '#F9FAFB' },
    h6: { fontWeight: 600, letterSpacing: '-0.01em', color: '#F9FAFB' },
    body1: { fontSize: '1rem', fontWeight: 400, color: '#F9FAFB' },
    body2: { fontSize: '0.875rem', fontWeight: 400, color: '#6B7280' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#080B12",
          color: "#F9FAFB",
          fontFamily: '"Inter", sans-serif',
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: "#111827",
          border: '1px solid #1F2937',
          borderRadius: 12,
          backgroundImage: 'none',
        }
      }
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#1F2937'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 8,
          transition: 'all 0.15s ease-in-out',
          '&:active': {
            transform: 'scale(0.97)'
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.15s ease-in-out',
          '&:active': {
            transform: 'scale(0.95)'
          }
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: "#0D1117",
          color: "#6B7280",
          fontSize: '11px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          borderBottom: '1px solid #1F2937',
          padding: '12px 16px'
        },
        body: {
          color: "#F9FAFB",
          borderBottom: '1px solid #1F2937',
          fontSize: '13px',
          padding: '14px 16px'
        }
      }
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(31, 41, 55, 0.4) !important'
          }
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#111827",
          border: '1px solid #1F2937',
          borderRadius: 16,
        }
      }
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& label.Mui-focused': {
            color: '#00D4FF',
          },
          '& .MuiInput-underline:after': {
            borderBottomColor: '#00D4FF',
          },
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#0D1117',
            '& fieldset': {
              borderColor: '#1F2937',
            },
            '&:hover fieldset': {
              borderColor: '#374151',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#00D4FF',
            },
          },
          '& .MuiFilledInput-root': {
            backgroundColor: '#0D1117',
            '&:before': {
              borderBottomColor: '#1F2937',
            },
            '&:after': {
              borderBottomColor: '#00D4FF',
            },
            '&:hover:not(.Mui-disabled):before': {
              borderBottomColor: '#374151',
            }
          }
        }
      }
    }
  }
});

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post("/auth/login", { email: email.trim(), password });
      setAdminToken(data.token);
      onLogin(data.token, data.admin);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ 
      height: '100vh', 
      width: '100vw', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, #1e1b4b 0%, #080B12 70%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <Box sx={{ position: 'absolute', inset: 0, opacity: 0.03, background: 'url("https://www.transparenttextures.com/patterns/carbon-fibre.png")' }} />
      <Container maxWidth="xs" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper elevation={0} sx={{ p: 5, width: '100%', textAlign: 'center', backgroundColor: '#111827', border: '1px solid #1F2937' }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 950 }}>AKSH <span style={{ color: '#00D4FF' }}>SYSTEMS</span></Typography>
            <Typography variant="body2" sx={{ color: '#6B7280', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.1em' }}>Management Console</Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2, border: '1px solid #FF2D2D', backgroundColor: 'rgba(255, 45, 45, 0.05)', color: '#FF2D2D' }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField 
              fullWidth label="Admin Email" type="email" required 
              variant="filled"
              value={email} onChange={e => setEmail(e.target.value)}
            />
            <TextField 
              fullWidth label="Secret Key" type="password" required 
              variant="filled"
              value={password} onChange={e => setPassword(e.target.value)}
            />
            <Button 
              fullWidth variant="contained" type="submit" size="large" 
              disabled={loading} sx={{ mt: 2, height: 50, fontSize: '0.9rem', backgroundColor: '#00D4FF', color: '#080B12', fontWeight: 700, '&:hover': { backgroundColor: '#00B8DE' } }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "Access Dashboard"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default function AdminDashboardPage() {
  const [token, setToken] = useState(() => getAdminToken());
  const [admin, setAdmin] = useState(null);
  const [section, setSection] = useState("services");

  useEffect(() => {
    if (!token) { setAdmin(null); return; }
    let cancelled = false;
    api.get("/auth/me")
      .then(res => { if (!cancelled) setAdmin(res.data.admin); })
      .catch(() => {
        if (!cancelled) {
          setAdminToken(null);
          setToken(null);
          setAdmin(null);
        }
      });
    return () => { cancelled = true; };
  }, [token]);

  if (!token) return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LoginScreen onLogin={(t, a) => { setToken(t); setAdmin(a); }} />
    </ThemeProvider>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
        <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: '#0D1117', color: 'text.primary', boxShadow: 'none', borderBottom: '1px solid #1F2937' }}>
          <Toolbar sx={{ justifyContent: 'space-between', minHeight: '56px !important', height: 56 }}>
            <Typography variant="h6" noWrap component="div" sx={{ color: 'white', fontWeight: 800, letterSpacing: '-0.5px', display: 'flex', alignItems: 'center' }}>
              AKSH <span style={{ color: '#FF2D2D', marginLeft: '4px' }}>SYSTEMS</span> <span style={{ fontWeight: 400, fontSize: '0.7rem', color: '#6B7280', marginLeft: 8, padding: '2px 6px', backgroundColor: '#1F2937', borderRadius: '4px', textTransform: 'uppercase' }}>CPANEL</span>
            </Typography>
            {admin && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" display="block" sx={{ color: '#6B7280', fontWeight: 500 }}>Authenticated as</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#F9FAFB' }}>{admin.name}</Typography>
                </Box>
                <Avatar sx={{ width: 36, height: 36, bgcolor: '#00D4FF', color: '#080B12', fontWeight: 700 }}>
                  {admin.name?.charAt(0) || <AccountCircle />}
                </Avatar>
              </Box>
            )}
          </Toolbar>
        </AppBar>

        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            ['& .MuiDrawer-paper']: { 
              width: drawerWidth, 
              boxSizing: 'border-box', 
              borderRight: '1px solid #1F2937',
              backgroundColor: '#0D1117',
              backgroundImage: 'none'
            },
          }}
        >
          <Toolbar sx={{ minHeight: '56px !important' }} />
          <Box sx={{ overflow: 'auto', mt: 3, display: 'flex', flexDirection: 'column', height: 'calc(100% - 56px)' }}>
            <List sx={{ px: 1, flexGrow: 1 }}>
              {NAV.map((item) => {
                const isActive = section === item.key;
                return (
                  <ListItem key={item.key} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton 
                      selected={isActive}
                      onClick={() => setSection(item.key)}
                      sx={{ 
                        borderRadius: '8px',
                        py: 1,
                        px: 2,
                        borderLeft: '3px solid transparent',
                        transition: 'all 0.15s ease',
                        ...(isActive ? {
                          borderLeftColor: '#00D4FF',
                          bgcolor: 'rgba(0, 212, 255, 0.08) !important', 
                          color: '#00D4FF',
                          '& .MuiListItemIcon-root': { color: '#00D4FF' }
                        } : {
                          color: '#6B7280',
                          '& .MuiListItemIcon-root': { color: '#6B7280' },
                          '&:hover': { 
                            bgcolor: 'rgba(255, 45, 45, 0.04)',
                            color: '#FF2D2D',
                            '& .MuiListItemIcon-root': { color: '#FF2D2D' }
                          }
                        })
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>{item.icon}</ListItemIcon>
                      <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '14px', fontWeight: isActive ? 600 : 500 }} />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
            <Box sx={{ p: 2, borderTop: '1px solid #1F2937' }}>
              <Button 
                fullWidth 
                variant="text" 
                startIcon={<Logout />}
                onClick={() => { setAdminToken(null); setToken(null); }}
                sx={{ 
                  borderRadius: 2, 
                  color: '#6B7280', 
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1,
                  fontFamily: '"Inter", sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  '&:hover': { 
                    color: '#FF2D2D',
                    bgcolor: 'rgba(255, 45, 45, 0.04)'
                  } 
                }}
              >
                Logout
              </Button>
            </Box>
          </Box>
        </Drawer>

        <Box component="main" sx={{ flexGrow: 1, p: 4, bgcolor: '#080B12', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Toolbar sx={{ minHeight: '56px !important' }} />
          <Container maxWidth="xl" sx={{ p: 0, mt: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ 
                p: 1.25, 
                borderRadius: '8px', 
                bgcolor: 'rgba(0, 212, 255, 0.1)', 
                color: '#00D4FF',
                border: '1px solid rgba(0, 212, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {NAV.find(n => n.key === section)?.icon}
              </Box>
              <Typography variant="h5" sx={{ fontFamily: '"Inter", sans-serif', fontWeight: 700 }}>
                {SECTION_TITLES[section]}
              </Typography>
            </Box>
            <Paper elevation={0} sx={{ p: 0, borderRadius: '12px', overflow: 'hidden', bgcolor: '#111827', border: '1px solid #1F2937', flexGrow: 1 }}>
              {section === "services"     && <ManageServices />}
              {section === "blogs"        && <ManageBlogs />}
              {section === "testimonials" && <ManageTestimonials />}
              {section === "jobs"         && <ManageJobs />}
              {section === "contacts"     && <ViewContacts />}
              {section === "applications" && <ViewApplications />}
            </Paper>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

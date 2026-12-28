import { useCallback, useEffect, useState } from "react";
import { 
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, 
  AppBar, Toolbar, Typography, Button, Container, Paper, 
  TextField, Alert, CircularProgress, CssBaseline, ThemeProvider, createTheme, 
  Avatar, IconButton, useMediaQuery
} from "@mui/material";
import { 
  Settings, PostAdd, Comment, Work, ContactMail, Logout, 
  AccountCircle, AssignmentInd, MonitorHeart, Menu as MenuIcon, ArrowOutward, VerifiedUser, LockOutlined, ShieldOutlined, StorageOutlined, KeyOutlined
} from "@mui/icons-material";
import logo from "../assets/logo-white1.png";
import { api } from "../services/api.js";
import MonitoringDashboard from "./admin/MonitoringDashboard.jsx";
import ManageServices from "./admin/ManageServices.jsx";
import ManageBlogs from "./admin/ManageBlogs.jsx";
import ManageTestimonials from "./admin/ManageTestimonials.jsx";
import ManageJobs from "./admin/ManageJobs.jsx";
import ViewContacts from "./admin/ViewContacts.jsx";
import ViewApplications from "./admin/ViewApplications.jsx";

const drawerWidth = 248;

const NAV = [
  { key: "monitoring", label: "Monitoring", icon: <MonitorHeart /> },
  { key: "services",     label: "Services",      icon: <Settings /> },
  { key: "blogs",        label: "Blogs",          icon: <PostAdd /> },
  { key: "testimonials", label: "Testimonials",   icon: <Comment /> },
  { key: "jobs",         label: "Jobs",           icon: <Work /> },
  { key: "contacts",     label: "Contacts",       icon: <ContactMail /> },
  { key: "applications", label: "Applications",   icon: <AssignmentInd /> },
];

const SECTION_TITLES = {
  monitoring: "Monitoring Dashboard",
  services: "Manage Services",
  blogs: "Manage Blogs",
  testimonials: "Manage Testimonials",
  jobs: "Manage Jobs",
  contacts: "Contact Submissions",
  applications: "Job Applications",
};

// Mirrors the public Premium Hybrid palette; the theme is only mounted under /admin.
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#d31920", dark: "#ae1017", contrastText: "#ffffff" },
    secondary: { main: "#171c24" },
    error: { main: "#c51e25" }, success: { main: "#087449" }, warning: { main: "#985b05" },
    background: { default: "#f7f6f3", paper: "#ffffff" },
    divider: "#dedfdd",
    text: { primary: "#171c24", secondary: "#606773" }
  },
  typography: {
    fontFamily: "Inter, Arial, sans-serif",
    h4: { fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.13 },
    h5: { fontWeight: 750, letterSpacing: "-0.035em" },
    h6: { fontWeight: 700, letterSpacing: "-0.025em" },
    body2: { fontSize: "0.875rem" }
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: { styleOverrides: {
      body: { backgroundColor: "#f7f6f3", color: "#171c24", fontFamily: "Inter, Arial, sans-serif" },
      "h1,h2,h3,h4": { color: "inherit", fontFamily: "Inter, Arial, sans-serif" },
      ".MuiInputBase-input:focus": { boxShadow: "none" },
      "a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible": { outline: "3px solid #e14347", outlineOffset: 3 },
      "@media (prefers-reduced-motion: reduce)": { "*,*::before,*::after": { animationDuration: "0.01ms !important", transitionDuration: "0.01ms !important", scrollBehavior: "auto !important" } }
    } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 700, borderRadius: 7, minHeight: 40 }, contained: { boxShadow: "none", "&:hover": { boxShadow: "none" } } } },
    MuiTableCell: { styleOverrides: {
      head: { backgroundColor: "#f7f6f3", color: "#606773", fontSize: 12, fontWeight: 700, letterSpacing: ".025em", padding: "13px 16px" },
      body: { color: "#171c24", fontSize: 13, padding: "14px 16px" }
    } },
    MuiTableRow: { styleOverrides: { root: { "&:hover": { backgroundColor: "#faf9f7" } } } },
    MuiDialog: { styleOverrides: { paper: { border: "1px solid #dedfdd", borderRadius: 12, backgroundImage: "none" } } },
    MuiBackdrop: { styleOverrides: { root: { backgroundColor: "rgba(20,24,32,.56)" } } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: "#fff" } } },
    MuiFilledInput: { styleOverrides: { root: { backgroundColor: "#f7f6f3", "&:hover": { backgroundColor: "#f1efeb" }, "&.Mui-focused": { backgroundColor: "#f7f6f3" } } } },
  }
});

function AdminBrand() {
  return <Box component="a" href="/" aria-label="AKSH Systems home" sx={{display:"inline-flex", alignItems:"center", gap:1, flexShrink:0, color:"text.primary", textDecoration:"none", fontWeight:800, letterSpacing:"-.03em", fontSize:{xs:15,sm:18}, whiteSpace:"nowrap"}}>
    <Box component="img" src={logo} alt="" width={36} height={36} sx={{objectFit:"contain",width:{xs:30,sm:36},height:{xs:30,sm:36}}}/>
    <span><Box component="strong" sx={{color:"primary.main"}}>AKSH</Box> SYSTEMS</span>
  </Box>;
}

// Decorative, local-only visual: no telemetry, external assets or animation libraries.
function SecureEnterprisePanel() {
  const nodes = [
    { icon: <KeyOutlined/>, position: {left:"50%", top:"7%"} },
    { icon: <StorageOutlined/>, position: {left:"9%", top:"50%"} },
    { icon: <MonitorHeart/>, position: {left:"91%", top:"50%"} },
    { icon: <VerifiedUser/>, position: {left:"50%", top:"93%"} },
  ];
  return (
    <Box sx={{
      display:{xs:"none",md:"flex"},flexDirection:"column",justifyContent:"space-between",
      bgcolor:"#141820",color:"white",borderRadius:2,overflow:"hidden",minWidth:0,
      position:"relative",isolation:"isolate",border:"1px solid #35353d",
      backgroundImage:"radial-gradient(ellipse at 50% 70%, #361c29 0%, #1c1c26 42%, #141820 76%)",
    }}>
      <Box sx={{p:{md:4,lg:5},pb:{md:1,lg:1},position:"relative",zIndex:1}}>
        <Typography variant="overline" sx={{display:"flex",alignItems:"center",gap:1,color:"#ff918e",fontWeight:750,letterSpacing:".1em"}}>
          <Box component="span" sx={{width:7,height:7,borderRadius:"50%",bgcolor:"#ff7775",boxShadow:"0 0 14px #f85456"}}/> Secure workspace
        </Typography>
        <Typography component="h2" variant="h4" sx={{color:"white",mt:1,fontSize:{md:"2.45rem",lg:"3.05rem"}}}>Control with confidence.</Typography>
        <Typography sx={{color:"#d4d7dc",mt:2,maxWidth:380,lineHeight:1.7}}>Manage website content, enquiries and system monitoring with protected administrator access.</Typography>
      </Box>
      <Box aria-hidden="true" data-testid="admin-security-visual" sx={{
        flex:1,minHeight:{md:260,lg:310},display:"grid",placeItems:"center",
        position:"relative",mt:2,overflow:"hidden",
        backgroundImage:"linear-gradient(#ffffff06 1px, transparent 1px), linear-gradient(90deg, #ffffff06 1px, transparent 1px)",
        backgroundSize:"28px 28px",
        maskImage:"linear-gradient(transparent, #000 16%, #000 90%, transparent)"
      }}>
        <Box sx={{
          width:{md:"min(84%, 270px)",lg:"min(78%, 310px)"},aspectRatio:"1",position:"relative",
          display:"grid",placeItems:"center",
          "@keyframes akshSecurityReveal":{from:{opacity:.25,transform:"scale(.94)"},to:{opacity:1,transform:"scale(1)"}},
          animation:"akshSecurityReveal 1.8s ease-out both",
          "@media (prefers-reduced-motion: reduce)":{animation:"none"}
        }}>
          {[{inset:"0%",border:"1px solid #e8505629"},{inset:"8%",border:"1px dashed #f36e6b70"},{inset:"19%",border:"1px solid #ef636940"},{inset:"32%",border:"1px solid #e8595a55"}].map(ring=>
            <Box key={ring.inset} sx={{position:"absolute",inset:ring.inset,border:ring.border,borderRadius:"50%"}}/>
          )}
          <Box sx={{position:"absolute",width:"100%",height:"1px",background:"linear-gradient(90deg,transparent,#e25a5d70,transparent)"}}/>
          <Box sx={{position:"absolute",height:"100%",width:"1px",background:"linear-gradient(transparent,#e25a5d70,transparent)"}}/>
          <Box sx={{
            position:"absolute",inset:"8%",borderRadius:"50%",
            background:"conic-gradient(from 220deg, transparent 0deg, transparent 292deg, #e84a4e0b 315deg, #ed51543b 356deg, transparent 360deg)",
            "@keyframes akshSecuritySweep":{from:{transform:"rotate(0deg)",opacity:.8},to:{transform:"rotate(225deg)",opacity:.5}},
            animation:"akshSecuritySweep 3.5s ease-out both",
            "@media (prefers-reduced-motion: reduce)":{animation:"none"}
          }}/>
          {nodes.map(({icon,position},index)=><Box key={index} sx={{
            position:"absolute",...position,transform:"translate(-50%, -50%)",width:40,height:40,
            display:"grid",placeItems:"center",borderRadius:1.5,border:"1px solid #ef76766b",
            color:"#ff9e9b",bgcolor:"#1c222c",boxShadow:"0 0 16px #ff4e4718",
            "& .MuiSvgIcon-root":{fontSize:22}
          }}>{icon}</Box>)}
          <Box sx={{
            width:"42%",aspectRatio:"1",position:"relative",display:"grid",placeItems:"center",
            borderRadius:"28%",border:"1px solid #f278787d",color:"#ff8582",
            background:"linear-gradient(145deg,#3f2229,#25222d)",
            boxShadow:"0 0 44px #e93a3e32, inset 0 0 28px #e63d4020"
          }}>
            <ShieldOutlined sx={{fontSize:"clamp(68px,7vw,100px)"}}/>
            <LockOutlined sx={{position:"absolute",fontSize:"clamp(22px,2.5vw,32px)",color:"#fff2f1",mt:-.7}}/>
          </Box>
        </Box>
      </Box>
      <Box sx={{px:{md:4,lg:5},pb:{md:3,lg:4},pt:2,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:1}}>
        <Box sx={{display:"flex",gap:1,alignItems:"center",color:"#d4d7dc"}}>
          <LockOutlined sx={{fontSize:17,color:"#ff918e"}}/>
          <Typography variant="caption" sx={{fontWeight:600}}>Two-factor authentication</Typography>
        </Box>
        <Typography variant="caption" sx={{color:"#adb3bd"}}>AKSH Systems</Typography>
      </Box>
    </Box>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp,setOtp]=useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post("/auth/login", { email: email.trim(), password, ...(otp?{otp}:{}) });
      onLogin(data.admin);
    } catch (err) {
      setOtp("");
      setError(err.response?.data?.error || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{minHeight:"100dvh",bgcolor:"background.default",display:"flex",flexDirection:"column"}}>
      <Box component="header" sx={{bgcolor:"background.paper",borderBottom:1,borderColor:"divider"}}>
        <Container maxWidth="lg" sx={{minHeight:72,display:"flex",alignItems:"center",justifyContent:"space-between",gap:1}}>
          <AdminBrand/>
          <Button component="a" href="/" color="secondary" endIcon={<ArrowOutward/>} sx={{fontSize:{xs:12,sm:14}}}>Public website</Button>
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{flex:1,display:"grid",alignItems:"center",py:{xs:3,sm:5,md:7}}}>
        <Box sx={{display:"grid",gridTemplateColumns:{xs:"minmax(0,1fr)",md:"minmax(0,1.05fr) minmax(0,.95fr)"},gap:{xs:2,md:3},alignItems:"stretch"}}>
          <SecureEnterprisePanel/>
          <Paper elevation={0} sx={{p:{xs:2.5,sm:4,lg:5},border:1,borderColor:"divider",borderRadius:2,width:"100%",maxWidth:{xs:520,md:"none"},mx:"auto",display:"flex",flexDirection:"column",justifyContent:"center"}}>
            <Box sx={{display:"flex",alignItems:"center",gap:1,color:"primary.main",mb:2}}>
              <LockOutlined fontSize="small"/><Typography variant="overline" sx={{letterSpacing:".08em",fontWeight:750}}>Administrator access</Typography>
            </Box>
            <Typography component="h1" variant="h4" sx={{fontSize:{xs:"1.9rem",sm:"2.35rem"},mb:1}}>Sign in</Typography>
            <Typography color="text.secondary" variant="body2" sx={{mb:3}}>Use your administrator credentials and authenticator code.</Typography>
            {error && <Alert severity="error" sx={{mb:2}}>{error}</Alert>}
            <Box component="form" method="post" onSubmit={handleSubmit} sx={{display:"flex",flexDirection:"column",gap:2.25}}>
              <TextField fullWidth label="Admin Email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/>
              <TextField fullWidth label="Password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>
              <TextField fullWidth label="Authenticator code" required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} inputProps={{inputMode:"numeric",maxLength:6,pattern:"[0-9]{6}",autoComplete:"one-time-code"}} helperText="Enter the 6-digit code from your authenticator app."/>
              <Button fullWidth variant="contained" type="submit" size="large" disabled={loading || otp.length!==6} sx={{minHeight:50,mt:1}}>
                {loading ? <CircularProgress size={24} color="inherit"/> : "Access Dashboard"}
              </Button>
            </Box>
            <Box sx={{display:"flex",alignItems:"center",gap:1,mt:3,pt:2,borderTop:1,borderColor:"divider",color:"text.secondary"}}>
              <VerifiedUser fontSize="small" sx={{color:"success.main"}}/><Typography variant="caption">Two-factor authentication required</Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}

export default function AdminDashboardPage() {
  const [admin, setAdmin] = useState(null);
  const expireSession=useCallback(()=>setAdmin(null),[]);
  const [checking,setChecking]=useState(true);
  const [logoutError,setLogoutError]=useState("");
  const [section, setSection] = useState("monitoring");
  const compact = useMediaQuery(theme.breakpoints.down("md"));
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { if (!compact) setMenuOpen(false); }, [compact]);

  useEffect(()=>{
    let active=true;
    api.get("/auth/me").then(({data})=>{if(active)setAdmin(data.admin);}).catch(()=>{}).finally(()=>{if(active)setChecking(false);});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!admin)return;
    const check=()=>api.get("/auth/me").catch(error=>{if(error.response?.status===401)setAdmin(null);});
    const timer=setInterval(check,60000);
    return ()=>clearInterval(timer);
  },[admin]);
  async function logout(){
    setLogoutError("");
    try{await api.post("/auth/logout");setMenuOpen(false);setAdmin(null);}
    catch(error){if(error.response?.status===401)setAdmin(null);else setLogoutError("Sign-out could not be confirmed. Please try again.");}
  }
  if(checking)return <ThemeProvider theme={theme}><CssBaseline/><Box role="status" sx={{minHeight:"100dvh",display:"grid",placeItems:"center",bgcolor:"background.default",color:"text.secondary"}}>Checking session…</Box></ThemeProvider>;
  if(!admin)return <ThemeProvider theme={theme}><CssBaseline/><LoginScreen onLogin={setAdmin}/></ThemeProvider>;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
        <AppBar position="fixed" sx={{ zIndex: (theme) => compact ? theme.zIndex.appBar : theme.zIndex.drawer + 1, backgroundColor: '#ffffff', color: 'text.primary', boxShadow: 'none', borderBottom: '1px solid #dedfdd' }}>
          <Toolbar sx={{ justifyContent: 'space-between', gap: 1, minHeight: '68px !important', height: 68, px: { xs: 1, sm: 2 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, gap: 0.5 }}>
              {compact && <IconButton aria-label="Open admin navigation" aria-expanded={menuOpen} color="inherit" onClick={() => setMenuOpen(true)}><MenuIcon /></IconButton>}
              <AdminBrand/>
              <Typography variant="caption" sx={{display:{xs:"none",md:"block"},ml:2,pl:2,borderLeft:1,borderColor:"divider",color:"text.secondary",fontWeight:600}}>Administration</Typography>
            </Box>
            {admin && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: {xs:1,sm:2} }}>
                <Button component="a" href="/" color="secondary" endIcon={<ArrowOutward/>} sx={{display:{xs:'none',md:'inline-flex'}}}>Public website</Button>
                <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
                  <Typography variant="caption" display="block" sx={{ color: '#606773', fontWeight: 500 }}>Administrator</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#171c24' }}>{admin.name}</Typography>
                </Box>
                <Avatar sx={{ width: 36, height: 36, bgcolor: '#d31920', color: '#ffffff', fontWeight: 700 }}>
                  {admin.name?.charAt(0) || <AccountCircle />}
                </Avatar>
              </Box>
            )}
          </Toolbar>
        </AppBar>

        <Drawer
          variant={compact ? "temporary" : "permanent"}
          open={compact ? menuOpen : true}
          onClose={() => setMenuOpen(false)}
          ModalProps={compact ? { keepMounted: true } : undefined}
          sx={{
            width: compact ? 0 : drawerWidth,
            flexShrink: 0,
            ['& .MuiDrawer-paper']: { 
              width: drawerWidth, 
              boxSizing: 'border-box', 
              borderRight: '1px solid #dedfdd',
              backgroundColor: '#ffffff',
              backgroundImage: 'none'
            },
          }}
        >
          {!compact && <Toolbar sx={{ minHeight: '68px !important' }} />}
          <Box sx={{ overflow: 'auto', mt: 3, display: 'flex', flexDirection: 'column', height: compact ? '100%' : 'calc(100% - 68px)' }}>
            <Box component="nav" aria-label="Admin navigation" sx={{px:1.5,flexGrow:1}}>
              <Typography variant="overline" sx={{px:2,display:"block",mb:1,color:"text.secondary",fontWeight:700,letterSpacing:".1em"}}>Workspace</Typography>
              <List disablePadding>
              {NAV.map((item) => {
                const isActive = section === item.key;
                return (
                  <ListItem key={item.key} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton 
                      selected={isActive}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => { setSection(item.key); setMenuOpen(false); }}
                      sx={{ 
                        borderRadius: '8px',
                        py: 1,
                        px: 2,
                        borderLeft: '3px solid transparent',
                        transition: 'all 0.15s ease',
                        ...(isActive ? {
                          borderLeftColor: '#d31920',
                          bgcolor: 'rgba(211, 25, 32, 0.08) !important', 
                          color: '#d31920',
                          '& .MuiListItemIcon-root': { color: '#d31920' }
                        } : {
                          color: '#606773',
                          '& .MuiListItemIcon-root': { color: '#606773' },
                          '&:hover': { 
                            bgcolor: 'rgba(197, 30, 37, 0.04)',
                            color: '#c51e25',
                            '& .MuiListItemIcon-root': { color: '#c51e25' }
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
            </Box>
            {logoutError&&<Alert severity="error">{logoutError}</Alert>}
            <Box sx={{ p: 2, borderTop: '1px solid #dedfdd' }}>
              <Button 
                fullWidth 
                variant="text" 
                startIcon={<Logout />}
                onClick={logout}
                sx={{ 
                  borderRadius: 2, 
                  color: '#606773', 
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1,
                  fontFamily: '"Inter", sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  '&:hover': { 
                    color: '#c51e25',
                    bgcolor: 'rgba(197, 30, 37, 0.04)'
                  } 
                }}
              >
                Logout
              </Button>
            </Box>
          </Box>
        </Drawer>

        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, width: compact ? '100%' : `calc(100% - ${drawerWidth}px)`, p: { xs: 1.5, sm: 3, md: 4 }, bgcolor: 'background.default', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Toolbar sx={{ minHeight: '68px !important' }} />
          <Container maxWidth="xl" disableGutters sx={{ minWidth: 0, p: 0, mt: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <Box component="header" sx={{mb:3,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:2,bgcolor:"#141820",color:"white",borderRadius:2,p:{xs:2.5,sm:3.5},minWidth:0}}>
              <Box sx={{minWidth:0}}>
                <Typography variant="overline" sx={{display:"block",color:"#ff918e",fontWeight:750,letterSpacing:".1em",mb:.5}}>Administration</Typography>
                <Typography component="h1" variant="h4" sx={{fontSize:{xs:"1.65rem",sm:"2.1rem",lg:"2.4rem"},color:"white",overflowWrap:"anywhere"}}>{SECTION_TITLES[section]}</Typography>
              </Box>
              <Box sx={{display:{xs:"none",sm:"grid"},placeItems:"center",width:48,height:48,bgcolor:"#282d36",color:"#ff918e",borderRadius:2}}>{NAV.find(n=>n.key===section)?.icon}</Box>
            </Box>
            <Paper elevation={0} sx={{ p: 0, borderRadius: '12px', minWidth: 0, maxWidth: '100%', overflow: 'hidden', bgcolor: section === 'monitoring' ? 'transparent' : 'background.paper', border: section === 'monitoring' ? 'none' : '1px solid #dedfdd', flexGrow: 1 }}>
              {section === "monitoring" && <MonitoringDashboard onSessionExpired={expireSession} />}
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

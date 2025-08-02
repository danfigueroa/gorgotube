import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Tabs,
  Tab,
  Box,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { YouTube, Analytics, Add, Refresh } from '@mui/icons-material';
import Dashboard from './components/Dashboard';
import AddChannel from './components/AddChannel';
import { ChannelStats } from './types';
import { DataService } from './services/dataService';
import { youtubeService } from './services/youtubeService';
import sampleData from './data/sampleData.json';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#ff0000', // YouTube red
    },
    secondary: {
      main: '#282828', // YouTube dark
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

function App() {
  const [currentTab, setCurrentTab] = useState(0);
  const [channelStats, setChannelStats] = useState<ChannelStats[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = DataService.loadData();
    
    // Se não há dados salvos, carrega dados de exemplo para demonstração
    if (data.channelStats.length === 0) {
      setChannelStats(sampleData.channelStats as ChannelStats[]);
      setLastGenerated(sampleData.lastGenerated);
    } else {
      setChannelStats(data.channelStats);
      setLastGenerated(data.lastGenerated || null);
    }
  };

  const handleGenerateStats = async () => {
    const channels = DataService.getChannels();
    
    if (channels.length === 0) {
      setError('Adicione pelo menos um canal antes de gerar estatísticas');
      return;
    }

    setIsGenerating(true);
    setError('');
    setSuccess('');

    try {
      const stats = await youtubeService.generateChannelStats(channels);
      DataService.updateChannelStats(stats);
      setChannelStats(stats);
      setLastGenerated(new Date().toISOString());
      setSuccess(`Estatísticas geradas para ${stats.length} canais!`);
      setCurrentTab(0); // Vai para a aba do dashboard
      
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message || 'Erro ao gerar estatísticas');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleChannelAdded = () => {
    loadData();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <YouTube sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            GorgoTube - Dashboard de Canais do YouTube
          </Typography>
          <Button
            color="inherit"
            onClick={handleGenerateStats}
            disabled={isGenerating}
            startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : <Refresh />}
          >
            {isGenerating ? 'Gerando...' : 'Gerar Estatísticas'}
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {lastGenerated && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Última atualização: {new Date(lastGenerated).toLocaleString('pt-BR')}
          </Alert>
        )}

        {channelStats.length > 0 && channelStats === sampleData.channelStats && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <strong>⚠️ QUOTA DA API EXCEDIDA:</strong> A quota diária da API do YouTube foi excedida.
            <br />
            <strong>🔧 Soluções:</strong>
            • Aguarde até amanhã para a quota ser renovada (00:00 UTC)
            • Use uma nova chave de API com quota disponível
            • Considere aumentar a quota no Google Cloud Console
            <br />
            <strong>📊 Dados Atuais:</strong> Exibindo dados de exemplo para demonstração.
            <br />
            <strong>💡 Dica:</strong> A quota gratuita da YouTube Data API v3 é de 10.000 unidades/dia.
            Cada busca de canal consome ~100 unidades, cada lista de vídeos ~1-5 unidades.
          </Alert>
        )}

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab
              icon={<Analytics />}
              label="Dashboard"
              id="tab-0"
              aria-controls="tabpanel-0"
            />
            <Tab
              icon={<Add />}
              label="Gerenciar Canais"
              id="tab-1"
              aria-controls="tabpanel-1"
            />
          </Tabs>
        </Box>

        <TabPanel value={currentTab} index={0}>
          <Dashboard channelStats={channelStats} isLoading={isGenerating} />
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          <AddChannel onChannelAdded={handleChannelAdded} />
        </TabPanel>
      </Container>
    </ThemeProvider>
  );
}

export default App;

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add, Search, Delete } from '@mui/icons-material';
import { YouTubeChannel } from '../types';
import { youtubeService } from '../services/youtubeService';
import { DataService } from '../services/dataService';
import { formatNumber } from '../utils/formatters';

interface AddChannelProps {
  onChannelAdded: () => void;
}

const AddChannel: React.FC<AddChannelProps> = ({ onChannelAdded }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<YouTubeChannel[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [apiKey, setApiKey] = useState(process.env.REACT_APP_YOUTUBE_API_KEY || '');
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [savedChannels, setSavedChannels] = useState<YouTubeChannel[]>([]);

  React.useEffect(() => {
    loadSavedChannels();
  }, []);

  const loadSavedChannels = () => {
    const channels = DataService.getChannels();
    setSavedChannels(channels);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Digite um termo de busca');
      return;
    }

    if (!apiKey) {
      setShowApiKeyDialog(true);
      return;
    }

    setIsSearching(true);
    setError('');
    setSearchResults([]);

    try {
      youtubeService.setApiKey(apiKey);
      const results = await youtubeService.searchChannels(searchQuery);
      setSearchResults(results);
      
      if (results.length === 0) {
        setError('Nenhum canal encontrado');
      }
    } catch (err) {
      setError('Erro ao buscar canais. Verifique sua chave da API.');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddChannel = async (channel: YouTubeChannel) => {
    try {
      DataService.addChannel(channel);
      setSuccess(`Canal "${channel.name}" adicionado com sucesso!`);
      setSearchResults([]);
      setSearchQuery('');
      loadSavedChannels();
      onChannelAdded();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Erro ao adicionar canal');
    }
  };

  const handleRemoveChannel = (channelId: string) => {
    try {
      DataService.removeChannel(channelId);
      loadSavedChannels();
      onChannelAdded();
      setSuccess('Canal removido com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Erro ao remover canal');
    }
  };

  const handleApiKeySubmit = () => {
    if (apiKey.trim()) {
      setShowApiKeyDialog(false);
      handleSearch();
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Gerenciar Canais
      </Typography>

      {/* Buscar novos canais */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Adicionar Novo Canal
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              label="Buscar canal do YouTube"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Digite o nome do canal..."
            />
            <Button
              variant="contained"
              onClick={handleSearch}
              disabled={isSearching}
              startIcon={isSearching ? <CircularProgress size={20} /> : <Search />}
              sx={{ minWidth: 120 }}
            >
              {isSearching ? 'Buscando...' : 'Buscar'}
            </Button>
          </Box>

          {!apiKey && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Para buscar canais, você precisa configurar uma chave da API do YouTube.
              <Button 
                size="small" 
                onClick={() => setShowApiKeyDialog(true)}
                sx={{ ml: 1 }}
              >
                Configurar
              </Button>
            </Alert>
          )}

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

          {/* Resultados da busca */}
          {searchResults.length > 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Resultados da Busca
              </Typography>
              <List>
                {searchResults.map((channel) => (
                  <ListItem
                    key={channel.id}
                    secondaryAction={
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Add />}
                        onClick={() => handleAddChannel(channel)}
                      >
                        Adicionar
                      </Button>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar src={channel.thumbnailUrl} alt={channel.name} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={channel.name}
                      secondary={`${formatNumber(channel.subscriberCount)} inscritos • ${formatNumber(channel.viewCount)} visualizações`}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Canais salvos */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Canais Monitorados ({savedChannels.length})
          </Typography>
          
          {savedChannels.length === 0 ? (
            <Typography color="text.secondary">
              Nenhum canal adicionado ainda. Use a busca acima para adicionar canais.
            </Typography>
          ) : (
            <List>
              {savedChannels.map((channel) => (
                <ListItem
                  key={channel.id}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      color="error"
                      onClick={() => handleRemoveChannel(channel.id)}
                    >
                      <Delete />
                    </IconButton>
                  }
                >
                  <ListItemAvatar>
                    <Avatar src={channel.thumbnailUrl} alt={channel.name} />
                  </ListItemAvatar>
                  <ListItemText
                    primary={channel.name}
                    secondary={`Adicionado em ${new Date(channel.addedAt).toLocaleDateString('pt-BR')}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Dialog para configurar API Key */}
      <Dialog open={showApiKeyDialog} onClose={() => setShowApiKeyDialog(false)}>
        <DialogTitle>Configurar Chave da API do YouTube</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Para usar este aplicativo, você precisa de uma chave da API do YouTube.
            Você pode obter uma gratuitamente no Google Cloud Console.
          </Typography>
          <TextField
            fullWidth
            label="Chave da API do YouTube"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            type="password"
            placeholder="Cole sua chave da API aqui..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowApiKeyDialog(false)}>Cancelar</Button>
          <Button onClick={handleApiKeySubmit} variant="contained">
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AddChannel;
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  LinearProgress,
  Paper,
  Stack,
} from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { ChannelStats } from '../types';
import { formatNumber, formatPercentage, getGrowthColor, getGrowthIcon } from '../utils/formatters';

interface DashboardProps {
  channelStats: ChannelStats[];
  isLoading: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ channelStats, isLoading }) => {
  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Gerando Estatísticas...
        </Typography>
        <LinearProgress sx={{ mt: 2 }} />
      </Box>
    );
  }

  if (channelStats.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" color="text.secondary">
          Nenhuma estatística disponível
        </Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>
          Adicione canais e gere as estatísticas para ver o dashboard
        </Typography>
      </Box>
    );
  }

  // Ordena canais por views de vídeos normais do mês atual (excluindo Shorts)
  const sortedStats = [...channelStats].sort((a, b) => b.regularViews - a.regularViews);

  // Dados para o gráfico de pizza (total de views)
  const totalViews = sortedStats.reduce((sum, stat) => sum + stat.currentMonthViews, 0);
  const totalShortsViews = sortedStats.reduce((sum, stat) => sum + stat.shortsViews, 0);
  const totalRegularViews = totalViews - totalShortsViews;

  // Variáveis removidas: chartData e pieData (substituídas pelos novos gráficos comparativos)





  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard - Ranking de Canais
      </Typography>

      {/* Ranking detalhado - PRIORIDADE PRINCIPAL */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          🏆 Ranking por Views de Vídeos Normais (Mês Atual)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Ordenado por views de vídeos normais, excluindo Shorts
        </Typography>
        <Stack spacing={2}>
          {sortedStats.map((stat, index) => {
            const previousRegularViews = (stat.previousMonthViews || 0) - ((stat.previousMonthViews || 0) * (stat.shortsViews / (stat.currentMonthViews || 1)));
            const previousShortsViews = (stat.previousMonthViews || 0) - previousRegularViews;
            const regularViewsGrowth = stat.regularViews - previousRegularViews;
            const shortsViewsGrowth = stat.shortsViews - previousShortsViews;
            const regularViewsGrowthPercentage = previousRegularViews > 0 ? (regularViewsGrowth / previousRegularViews) * 100 : 0;
            const shortsViewsGrowthPercentage = previousShortsViews > 0 ? (shortsViewsGrowth / previousShortsViews) * 100 : 0;
            
            return ( <Card variant="outlined" key={stat.channelId} sx={{ bgcolor: index < 3 ? 'action.hover' : 'background.paper' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 60 }}>
                      <Typography variant="h5" sx={{ 
                        color: index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? '#CD7F32' : 'text.primary',
                        fontWeight: 'bold'
                      }}>
                        #{index + 1}
                      </Typography>
                      {index < 3 && (
                        <Typography sx={{ ml: 1, fontSize: '1.5rem' }}>
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                        </Typography>
                      )}
                    </Box>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                      {stat.channelName.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {stat.channelName}
                      </Typography>
                      
                      {/* Linha 1: Views Normais */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                          label={`🎬 Normais: ${formatNumber(stat.regularViews)}`}
                          color="primary"
                          size="small"
                          sx={{ fontWeight: 'bold' }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          Mês passado: {formatNumber(Math.round(previousRegularViews))}
                        </Typography>
                        <Chip
                          label={`${getGrowthIcon(regularViewsGrowthPercentage)} ${formatPercentage(regularViewsGrowthPercentage)}`}
                          sx={{ 
                            color: 'white',
                            bgcolor: getGrowthColor(regularViewsGrowthPercentage)
                          }}
                          size="small"
                        />

                      </Box>
                      
                      {/* Linha 2: Views Shorts */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                          label={`📱 Shorts: ${formatNumber(stat.shortsViews)}`}
                          color="secondary"
                          size="small"
                        />
                        <Typography variant="body2" color="text.secondary">
                          Mês passado: {formatNumber(Math.round(previousShortsViews))}
                        </Typography>
                        <Chip
                          label={`${getGrowthIcon(shortsViewsGrowthPercentage)} ${formatPercentage(shortsViewsGrowthPercentage)}`}
                          sx={{ 
                            color: 'white',
                            bgcolor: getGrowthColor(shortsViewsGrowthPercentage)
                          }}
                          size="small"
                        />

                      </Box>
                      
                      {/* Linha 3: Contagem de Vídeos */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Chip
                          label={`🎬 ${stat.currentMonthVideoCount} vídeos normais`}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                        <Chip
                          label={`📱 ${stat.currentMonthShortsCount} Shorts`}
                          color="secondary"
                          variant="outlined"
                          size="small"
                        />
                        <Typography variant="body2" color="text.secondary">
                          Mês passado: {stat.previousMonthVideoCount + stat.previousMonthShortsCount} total
                        </Typography>
                        <Chip
                           label={`${getGrowthIcon(stat.videoCountGrowth + stat.shortsCountGrowth)} ${stat.videoCountGrowth + stat.shortsCountGrowth > 0 ? '+' : ''}${stat.videoCountGrowth + stat.shortsCountGrowth || 0}`}
                           sx={{ 
                             color: 'white',
                             bgcolor: getGrowthColor(((stat.videoCountGrowth || 0) + (stat.shortsCountGrowth || 0)) * 10) // Multiplica por 10 para dar mais peso visual
                           }}
                           size="small"
                         />
                      </Box>
                      
                      {/* Linha 4: Total e Melhor Mês */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        <Chip
                          label={`📈 Total: ${formatNumber(stat.currentMonthViews)}`}
                          color="info"
                          size="small"
                        />
                        {stat.bestMonth && (
                          <Chip
                            label={`🏆 Melhor: ${stat.bestMonth.month} (${formatNumber(stat.bestMonth.views)})`}
                            color="success"
                            size="small"
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      </Paper>

      {/* Cards de resumo - Mês Atual */}
      <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>
        📊 Estatísticas do Mês Atual
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Total de Views (Mês Atual)
            </Typography>
            <Typography variant="h4">
              {formatNumber(totalViews)}
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Views de Shorts
            </Typography>
            <Typography variant="h4">
              {formatNumber(totalShortsViews)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {totalViews > 0 ? ((totalShortsViews / totalViews) * 100).toFixed(1) : 0}% do total
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Views de Vídeos Normais
            </Typography>
            <Typography variant="h4">
              {formatNumber(totalRegularViews)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {totalViews > 0 ? ((totalRegularViews / totalViews) * 100).toFixed(1) : 0}% do total
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              🎬 Vídeos Normais (Mês Atual)
            </Typography>
            <Typography variant="h4">
               {sortedStats.reduce((sum, stat) => sum + (stat.currentMonthVideoCount || 0), 0)}
             </Typography>
            <Typography variant="body2" color="text.secondary">
               Crescimento: {sortedStats.reduce((sum, stat) => sum + (stat.videoCountGrowth || 0), 0) > 0 ? '+' : ''}{sortedStats.reduce((sum, stat) => sum + (stat.videoCountGrowth || 0), 0)}
             </Typography>
           </CardContent>
         </Card>
         <Card sx={{ flex: 1, minWidth: 200 }}>
           <CardContent>
             <Typography color="text.secondary" gutterBottom>
               📱 Shorts (Mês Atual)
             </Typography>
             <Typography variant="h4">
               {sortedStats.reduce((sum, stat) => sum + (stat.currentMonthShortsCount || 0), 0)}
             </Typography>
             <Typography variant="body2" color="text.secondary">
               Crescimento: {sortedStats.reduce((sum, stat) => sum + (stat.shortsCountGrowth || 0), 0) > 0 ? '+' : ''}{sortedStats.reduce((sum, stat) => sum + (stat.shortsCountGrowth || 0), 0)}
             </Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 200 }}>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Canais Monitorados
            </Typography>
            <Typography variant="h4">
              {channelStats.length}
            </Typography>
          </CardContent>
        </Card>
      </Box>





      {/* Gráfico 1: Top 10 Canais por Views Totais */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          🏆 Top 10 Canais por Views Totais (Mês Atual)
        </Typography>
        <BarChart
          width={800}
          height={400}
          series={[
            {
              data: sortedStats.slice(0, 10).map(stat => stat.regularViews),
              label: 'Vídeos Normais',
              color: '#1976d2',
            },
            {
              data: sortedStats.slice(0, 10).map(stat => stat.shortsViews),
              label: 'Shorts',
              color: '#dc004e',
            },
          ]}
          xAxis={[{
            data: sortedStats.slice(0, 10).map(stat => stat.channelName),
            scaleType: 'band',
          }]}
          margin={{ left: 80, bottom: 100 }}
        />
      </Paper>

      {/* Gráfico 2: Maiores Crescimentos */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          📈 Top 10 Maiores Crescimentos (% vs Mês Anterior)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Canais que mais cresceram em relação ao mês anterior
        </Typography>
        <BarChart
          width={800}
          height={400}
          series={[
            {
              data: sortedStats
                .map(stat => {
                  const growth = stat.previousMonthViews > 0 
                    ? ((stat.currentMonthViews - stat.previousMonthViews) / stat.previousMonthViews) * 100 
                    : 0;
                  return { ...stat, growth };
                })
                .filter(stat => stat.growth > 0)
                .sort((a, b) => b.growth - a.growth)
                .slice(0, 10)
                .map(stat => stat.growth),
              label: 'Crescimento (%)',
              color: '#4caf50',
            },
          ]}
          xAxis={[{
            data: sortedStats
              .map(stat => {
                const growth = stat.previousMonthViews > 0 
                  ? ((stat.currentMonthViews - stat.previousMonthViews) / stat.previousMonthViews) * 100 
                  : 0;
                return { ...stat, growth };
              })
              .filter(stat => stat.growth > 0)
              .sort((a, b) => b.growth - a.growth)
              .slice(0, 10)
              .map(stat => stat.channelName),
            scaleType: 'band',
          }]}
          margin={{ left: 80, bottom: 100 }}
        />
      </Paper>

      {/* Gráfico 3: Maiores Quedas */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          📉 Top 10 Maiores Quedas (% vs Mês Anterior)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Canais que mais caíram em relação ao mês anterior
        </Typography>
        <BarChart
          width={800}
          height={400}
          series={[
            {
              data: sortedStats
                .map(stat => {
                  const growth = stat.previousMonthViews > 0 
                    ? ((stat.currentMonthViews - stat.previousMonthViews) / stat.previousMonthViews) * 100 
                    : 0;
                  return { ...stat, growth };
                })
                .filter(stat => stat.growth < 0)
                .sort((a, b) => a.growth - b.growth)
                .slice(0, 10)
                .map(stat => Math.abs(stat.growth)),
              label: 'Queda (%)',
              color: '#f44336',
            },
          ]}
          xAxis={[{
            data: sortedStats
              .map(stat => {
                const growth = stat.previousMonthViews > 0 
                  ? ((stat.currentMonthViews - stat.previousMonthViews) / stat.previousMonthViews) * 100 
                  : 0;
                return { ...stat, growth };
              })
              .filter(stat => stat.growth < 0)
              .sort((a, b) => a.growth - b.growth)
              .slice(0, 10)
              .map(stat => stat.channelName),
            scaleType: 'band',
          }]}
          margin={{ left: 80, bottom: 100 }}
        />
      </Paper>

      {/* Gráfico 4: Comparação Shorts vs Normais */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          📱 vs 🎬 Shorts vs Vídeos Normais por Canal
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Comparação da distribuição entre Shorts e vídeos normais
        </Typography>
        <BarChart
          width={800}
          height={400}
          series={[
            {
              data: sortedStats.slice(0, 10).map(stat => {
                const total = stat.currentMonthViews || 1;
                return (stat.shortsViews / total) * 100;
              }),
              label: 'Shorts (%)',
              color: '#dc004e',
            },
            {
              data: sortedStats.slice(0, 10).map(stat => {
                const total = stat.currentMonthViews || 1;
                return (stat.regularViews / total) * 100;
              }),
              label: 'Vídeos Normais (%)',
              color: '#1976d2',
            },
          ]}
          xAxis={[{
            data: sortedStats.slice(0, 10).map(stat => stat.channelName),
            scaleType: 'band',
          }]}
          margin={{ left: 80, bottom: 100 }}
        />
      </Paper>

      {/* Gráfico 5: Pizza - Distribuição Geral */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          🥧 Distribuição Geral: Shorts vs Vídeos Normais
        </Typography>
        <PieChart
            series={[
              {
                data: [
                  { id: 0, value: totalShortsViews, label: `Shorts (${formatNumber(totalShortsViews)})` },
                  { id: 1, value: totalRegularViews, label: `Vídeos Normais (${formatNumber(totalRegularViews)})` },
                ],
              },
            ]}
            width={400}
            height={200}
          />
      </Paper>


    </Box>
  );
};

export default Dashboard;
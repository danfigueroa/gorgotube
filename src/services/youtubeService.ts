import axios from 'axios'
import {
    YouTubeChannel,
    YouTubeApiResponse,
    YouTubeSearchResponse,
    YouTubeVideosResponse,
    VideoStats,
    ChannelStats,
    MonthlyStats,
} from '../types'
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns'

class YouTubeService {
    private apiKey: string = process.env.REACT_APP_YOUTUBE_API_KEY || ''
    private baseUrl = 'https://www.googleapis.com/youtube/v3'

    constructor() {
        console.log('🔑 Inicializando YouTubeService...')
        console.log('🔑 API Key do .env:', this.apiKey ? `${this.apiKey.substring(0, 10)}...` : 'NÃO ENCONTRADA')
        console.log('🔑 process.env.REACT_APP_YOUTUBE_API_KEY:', process.env.REACT_APP_YOUTUBE_API_KEY ? 'DEFINIDA' : 'INDEFINIDA')
    }

    setApiKey(apiKey: string): void {
        console.log('🔑 Definindo nova API Key:', apiKey ? `${apiKey.substring(0, 10)}...` : 'VAZIA')
        this.apiKey = apiKey
    }

    private checkApiKey(): void {
        if (!this.apiKey) {
            console.error('❌ Chave da API do YouTube não configurada!')
            throw new Error('Chave da API do YouTube não configurada')
        }
        console.log('✅ API Key verificada:', `${this.apiKey.substring(0, 10)}...`)
    }

    async searchChannels(query: string): Promise<YouTubeChannel[]> {
        this.checkApiKey()
        console.log('Buscando canais com query:', query)
        console.log('API Key configurada:', this.apiKey ? 'Sim' : 'Não')

        try {
            const searchResponse = await axios.get<YouTubeSearchResponse>(
                `${this.baseUrl}/search`,
                {
                    params: {
                        part: 'snippet',
                        type: 'channel',
                        q: query,
                        maxResults: 10,
                        key: this.apiKey,
                    },
                }
            )
            console.log('Resposta da busca:', searchResponse.data)

            const channelIds = searchResponse.data.items.map(
                (item) => item.id.channelId
            )

            if (channelIds.length === 0) {
                return []
            }

            return this.getChannelDetails(channelIds)
        } catch (error: any) {
            console.error('Erro ao buscar canais:', error)
            console.error('Detalhes do erro:', error.response?.data || error.message)
            if (error.response?.status === 403) {
                const message = error.response?.data?.error?.message || ''
                if (message.includes('quota') || message.includes('exceeded')) {
                    throw new Error('🚫 QUOTA EXCEDIDA: A quota diária da API do YouTube foi excedida. Aguarde até amanhã (00:00 UTC) ou use uma nova chave de API.')
                } else {
                    throw new Error('🔑 CHAVE INVÁLIDA: Chave da API inválida ou sem permissões para YouTube Data API')
                }
            } else if (error.response?.status === 400) {
                throw new Error('📝 PARÂMETROS INVÁLIDOS: Parâmetros de busca inválidos')
            }
            throw new Error(`❌ ERRO NA BUSCA: ${error.response?.data?.error?.message || error.message}`)
        }
    }

    async getChannelDetails(channelIds: string[]): Promise<YouTubeChannel[]> {
        this.checkApiKey()

        try {
            const response = await axios.get<YouTubeApiResponse>(
                `${this.baseUrl}/channels`,
                {
                    params: {
                        part: 'snippet,statistics',
                        id: channelIds.join(','),
                        key: this.apiKey,
                    },
                }
            )

            return response.data.items.map((item) => ({
                id: item.id,
                name: item.snippet.title,
                customUrl: item.snippet.customUrl,
                thumbnailUrl:
                    item.snippet.thumbnails.medium?.url ||
                    item.snippet.thumbnails.default.url,
                subscriberCount: parseInt(item.statistics.subscriberCount) || 0,
                videoCount: parseInt(item.statistics.videoCount) || 0,
                viewCount: parseInt(item.statistics.viewCount) || 0,
                addedAt: new Date().toISOString(),
            }))
        } catch (error) {
            console.error('Erro ao obter detalhes dos canais:', error)
            throw new Error('Erro ao obter detalhes dos canais')
        }
    }

    async getChannelVideos(
        channelId: string,
        maxResults: number = 200
    ): Promise<VideoStats[]> {
        this.checkApiKey()

        try {
            console.log(`🔍 Buscando vídeos do canal ${channelId} (máximo: ${maxResults})`)
            
            // Busca os vídeos mais recentes do canal
            const searchResponse = await axios.get(`${this.baseUrl}/search`, {
                params: {
                    part: 'snippet',
                    channelId,
                    type: 'video',
                    order: 'date',
                    maxResults,
                    key: this.apiKey,
                    publishedAfter: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), // Últimos 90 dias
                },
            })

            const videoIds = searchResponse.data.items.map(
                (item: any) => item.id.videoId
            )

            console.log(`📹 Encontrados ${videoIds.length} vídeos nos últimos 90 dias`)

            if (videoIds.length === 0) {
                console.log(`⚠️ Nenhum vídeo encontrado para o canal ${channelId} nos últimos 90 dias`)
                return []
            }

            // Busca detalhes dos vídeos
            const videosResponse = await axios.get<YouTubeVideosResponse>(
                `${this.baseUrl}/videos`,
                {
                    params: {
                        part: 'snippet,statistics,contentDetails',
                        id: videoIds.join(','),
                        key: this.apiKey,
                    },
                }
            )

            return videosResponse.data.items.map((video) => {
                // Validação para evitar erros com contentDetails undefined
                const videoDuration = video.contentDetails?.duration || 'PT0S'
                const duration = this.parseDuration(videoDuration)
                const isShort = duration <= 180 // Considera Shorts vídeos com até 3 minutos (180 segundos) - atualizado em outubro 2024

                return {
                    id: video.id,
                    title: video.snippet?.title || 'Título não disponível',
                    viewCount: parseInt(video.statistics?.viewCount || '0') || 0,
                    publishedAt: video.snippet?.publishedAt || new Date().toISOString(),
                    duration: videoDuration,
                    isShort,
                }
            })
        } catch (error: any) {
            console.error('Erro ao obter vídeos do canal:', error)
            
            // Verifica se é um erro da API do YouTube
            if (error.response) {
                const status = error.response.status
                const message = error.response.data?.error?.message || 'Erro desconhecido'
                
                console.error(`❌ Erro da API do YouTube (${status}): ${message}`)
                
                if (status === 403) {
                    if (message.includes('quota') || message.includes('exceeded')) {
                        throw new Error('🚫 QUOTA EXCEDIDA: A quota diária da API do YouTube foi excedida. Aguarde até amanhã (00:00 UTC) ou use uma nova chave de API.')
                    } else if (message.includes('API key')) {
                        throw new Error('🔑 CHAVE INVÁLIDA: Chave da API do YouTube inválida ou sem permissões.')
                    } else {
                        throw new Error('🚫 ACESSO NEGADO: Acesso negado pela API do YouTube. Verifique as permissões.')
                    }
                } else if (status === 404) {
                    throw new Error('Canal não encontrado ou não existe.')
                } else if (status === 400) {
                    throw new Error('Parâmetros inválidos na requisição à API.')
                } else {
                    throw new Error(`Erro da API do YouTube: ${message}`)
                }
            } else if (error.request) {
                console.error('❌ Erro de rede:', error.request)
                throw new Error('Erro de conexão com a API do YouTube. Verifique sua internet.')
            } else {
                console.error('❌ Erro interno:', error.message)
                throw new Error(`Erro interno: ${error.message}`)
            }
        }
    }

    async generateChannelStats(
        channels: YouTubeChannel[]
    ): Promise<ChannelStats[]> {
        const stats: ChannelStats[] = []

        console.log('🔄 Iniciando coleta de estatísticas para', channels.length, 'canais')
        console.log('⚠️ Limitações da API do YouTube:')
        console.log('• Máximo de 200 vídeos mais recentes por canal')
        console.log('• Apenas vídeos públicos são contabilizados')
        console.log('• Vídeos privados/não listados são excluídos')
        console.log('• Dados podem ter delay de até 48h')

        for (const channel of channels) {
            try {
                console.log(`📺 Coletando dados do canal: ${channel.name}`)
                const videos = await this.getChannelVideos(channel.id)
                console.log(`📊 ${videos.length} vídeos encontrados para ${channel.name}`)

                const currentMonth = new Date()
                const previousMonth = subMonths(currentMonth, 1)

                const currentMonthStart = startOfMonth(currentMonth)
                const currentMonthEnd = endOfMonth(currentMonth)
                const previousMonthStart = startOfMonth(previousMonth)
                const previousMonthEnd = endOfMonth(previousMonth)

                // Filtra vídeos do mês atual e anterior
                const currentMonthVideos = videos.filter((video) => {
                    const publishDate = new Date(video.publishedAt)
                    return (
                        publishDate >= currentMonthStart &&
                        publishDate <= currentMonthEnd
                    )
                })

                const previousMonthVideos = videos.filter((video) => {
                    const publishDate = new Date(video.publishedAt)
                    return (
                        publishDate >= previousMonthStart &&
                        publishDate <= previousMonthEnd
                    )
                })

                // Calcula views por tipo
                const currentMonthViews = currentMonthVideos.reduce(
                    (sum, video) => sum + video.viewCount,
                    0
                )
                const previousMonthViews = previousMonthVideos.reduce(
                    (sum, video) => sum + video.viewCount,
                    0
                )

                const shortsViews = currentMonthVideos
                    .filter((video) => video.isShort)
                    .reduce((sum, video) => sum + video.viewCount, 0)

                const regularViews = currentMonthViews - shortsViews

                const viewsGrowth = currentMonthViews - previousMonthViews
                const viewsGrowthPercentage =
                    previousMonthViews > 0
                        ? (viewsGrowth / previousMonthViews) * 100
                        : 0

                // Contagem de vídeos e Shorts por mês
                const currentMonthShortsCount = currentMonthVideos.filter(video => video.isShort).length
                const currentMonthVideoCount = currentMonthVideos.length - currentMonthShortsCount
                const previousMonthShortsCount = previousMonthVideos.filter(video => video.isShort).length
                const previousMonthVideoCount = previousMonthVideos.length - previousMonthShortsCount
                
                const videoCountGrowth = currentMonthVideoCount - previousMonthVideoCount
                const shortsCountGrowth = currentMonthShortsCount - previousMonthShortsCount
                
                console.log(`📈 ${channel.name}: ${currentMonthViews.toLocaleString()} views no mês atual`)
                console.log(`📱 ${channel.name}: ${shortsViews.toLocaleString()} views de Shorts (${currentMonthShortsCount} vídeos)`)
                console.log(`🎬 ${channel.name}: ${regularViews.toLocaleString()} views de vídeos normais (${currentMonthVideoCount} vídeos)`)
                console.log(`📊 ${channel.name}: ${currentMonthVideos.length} vídeos no mês atual (${currentMonthVideoCount} normais + ${currentMonthShortsCount} Shorts)`)
                console.log(`📈 Crescimento: ${videoCountGrowth > 0 ? '+' : ''}${videoCountGrowth} vídeos normais, ${shortsCountGrowth > 0 ? '+' : ''}${shortsCountGrowth} Shorts`)
                
                // Log detalhado de alguns vídeos para verificar classificação Shorts vs Normais
                console.log(`🔍 Exemplos de vídeos do ${channel.name}:`)
                currentMonthVideos.slice(0, 5).forEach(video => {
                    const durationInSeconds = this.parseDuration(video.duration)
                    console.log(`  - "${video.title.substring(0, 50)}..." | ${durationInSeconds}s | ${video.isShort ? '📱 Short' : '🎬 Normal'} | ${video.viewCount.toLocaleString()} views`)
                })
                
                // Log detalhado dos vídeos do mês atual para debug
                if (currentMonthVideos.length > 0) {
                    console.log(`🔍 Vídeos recentes de ${channel.name}:`)
                    currentMonthVideos.slice(0, 5).forEach(video => {
                        const publishedDate = new Date(video.publishedAt).toLocaleDateString('pt-BR')
                        console.log(`  • "${video.title.substring(0, 50)}..." - ${video.viewCount.toLocaleString()} views (${publishedDate})`)
                    })
                    if (currentMonthVideos.length > 5) {
                        console.log(`  ... e mais ${currentMonthVideos.length - 5} vídeos`)
                    }
                } else {
                    console.log(`⚠️ ${channel.name}: Nenhum vídeo encontrado no mês atual`)
                    console.log(`   Isso pode acontecer se:`)
                    console.log(`   • O canal não publicou vídeos este mês`)
                    console.log(`   • Os vídeos são muito recentes (delay da API)`)
                    console.log(`   • Os vídeos estão privados/não listados`)
                }

                // Gera estatísticas dos últimos 12 meses
                const last12MonthsStats = this.generateLast12MonthsStats(videos)
                const historicalStats = this.calculateHistoricalStats(last12MonthsStats)
                
                // Log detalhado dos últimos 12 meses para debug
                console.log(`📅 Distribuição mensal de ${channel.name} (últimos 12 meses):`);
                last12MonthsStats.forEach(month => {
                    if (month.views > 0) {
                        console.log(`   ${month.month}: ${month.views.toLocaleString()} views (${month.videoCount} vídeos)`);
                    }
                });

                stats.push({
                    channelId: channel.id,
                    channelName: channel.name,
                    currentMonthViews,
                    previousMonthViews,
                    shortsViews,
                    regularViews,
                    viewsGrowth,
                    viewsGrowthPercentage,
                    currentMonthVideoCount,
                    currentMonthShortsCount,
                    previousMonthVideoCount,
                    previousMonthShortsCount,
                    videoCountGrowth,
                    shortsCountGrowth,
                    last12MonthsStats,
                    ...historicalStats,
                    lastUpdated: new Date().toISOString(),
                })
            } catch (error: any) {
                console.error(
                    `❌ Erro ao gerar estatísticas para o canal ${channel.name}:`,
                    error.message || error
                )
                
                // Adiciona uma entrada de erro nas estatísticas para mostrar o problema
                stats.push({
                    channelId: channel.id,
                    channelName: `${channel.name} (ERRO)`,
                    currentMonthViews: 0,
                    previousMonthViews: 0,
                    shortsViews: 0,
                    regularViews: 0,
                    viewsGrowth: 0,
                    viewsGrowthPercentage: 0,
                    currentMonthVideoCount: 0,
                    currentMonthShortsCount: 0,
                    previousMonthVideoCount: 0,
                    previousMonthShortsCount: 0,
                    videoCountGrowth: 0,
                    shortsCountGrowth: 0,
                    last12MonthsStats: [],
                    totalViewsLast12Months: 0,
                    bestMonth: null,
                    worstMonth: null,
                    lastUpdated: new Date().toISOString(),
                })
                
                // Continua com os outros canais mesmo se um falhar
            }
        }

        return stats
    }

    private generateLast12MonthsStats(videos: VideoStats[]): MonthlyStats[] {
        const monthlyStats: MonthlyStats[] = []
        const currentDate = new Date()

        // Gera estatísticas para os últimos 12 meses
        for (let i = 0; i < 12; i++) {
            const monthDate = subMonths(currentDate, i)
            const monthStart = startOfMonth(monthDate)
            const monthEnd = endOfMonth(monthDate)
            const monthKey = format(monthDate, 'yyyy-MM')

            const monthVideos = videos.filter((video) => {
                const publishDate = new Date(video.publishedAt)
                return publishDate >= monthStart && publishDate <= monthEnd
            })

            const monthViews = monthVideos.reduce(
                (sum, video) => sum + video.viewCount,
                0
            )

            const monthShortsVideos = monthVideos.filter((video) => video.isShort)
            const monthShortsViews = monthShortsVideos.reduce(
                (sum, video) => sum + video.viewCount,
                0
            )

            const monthRegularViews = monthViews - monthShortsViews

            monthlyStats.push({
                month: monthKey,
                views: monthViews,
                shortsViews: monthShortsViews,
                regularViews: monthRegularViews,
                videoCount: monthVideos.length,
                shortsCount: monthShortsVideos.length,
            })
        }

        return monthlyStats.reverse() // Ordena do mais antigo para o mais recente
    }

    private calculateHistoricalStats(monthlyStats: MonthlyStats[]) {
        const totalViews = monthlyStats.reduce((sum, month) => sum + month.views, 0)

        // Log para debug dos dados históricos
        console.log(`📊 Dados históricos (limitados aos 200 vídeos mais recentes):`)
        console.log(`   Total de views dos últimos 12 meses: ${totalViews.toLocaleString()}`)
        console.log(`   ⚠️ Limitação: Baseado apenas nos vídeos disponíveis via API`)

        // Encontra o melhor e pior mês
        const bestMonth = monthlyStats.reduce((best, current) => 
            current.views > best.views ? current : best
        )
        const worstMonth = monthlyStats.reduce((worst, current) => 
            current.views < worst.views ? current : worst
        )

        return {
            totalViewsLast12Months: totalViews,
            bestMonth: bestMonth.views > 0 ? bestMonth : null,
            worstMonth: worstMonth.views >= 0 ? worstMonth : null,
        }
    }

    private parseDuration(duration: string): number {
        // Converte duração ISO 8601 (PT1M30S) para segundos
        if (!duration || typeof duration !== 'string') {
            console.warn('⚠️ Duração inválida ou undefined:', duration)
            return 0
        }
        
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        if (!match) return 0

        const hours = parseInt(match[1] || '0')
        const minutes = parseInt(match[2] || '0')
        const seconds = parseInt(match[3] || '0')

        return hours * 3600 + minutes * 60 + seconds
    }
}

export const youtubeService = new YouTubeService()

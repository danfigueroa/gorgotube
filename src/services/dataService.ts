import { AppData, YouTubeChannel, ChannelStats, ChannelHistory } from '../types';

const DATA_FILE_NAME = 'gorgotube-data.json';

export class DataService {
  private static getDefaultData(): AppData {
    return {
      channels: [],
      channelStats: [],
      history: [],
    };
  }

  static loadData(): AppData {
    try {
      const savedData = localStorage.getItem(DATA_FILE_NAME);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
    return this.getDefaultData();
  }

  static saveData(data: AppData): void {
    try {
      localStorage.setItem(DATA_FILE_NAME, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
    }
  }

  static addChannel(channel: YouTubeChannel): void {
    const data = this.loadData();
    
    // Verifica se o canal já existe
    const existingChannel = data.channels.find(c => c.id === channel.id);
    if (existingChannel) {
      throw new Error('Canal já adicionado');
    }

    data.channels.push(channel);
    this.saveData(data);
  }

  static removeChannel(channelId: string): void {
    const data = this.loadData();
    data.channels = data.channels.filter(c => c.id !== channelId);
    data.channelStats = data.channelStats.filter(s => s.channelId !== channelId);
    data.history = data.history.filter(h => h.channelId !== channelId);
    this.saveData(data);
  }

  static updateChannelStats(stats: ChannelStats[]): void {
    const data = this.loadData();
    
    // Atualiza o histórico antes de substituir as estatísticas atuais
    stats.forEach(newStat => {
      const existingHistory = data.history.find(h => h.channelId === newStat.channelId);
      
      if (existingHistory) {
        // Adiciona a estatística atual ao histórico se não for duplicada
        const lastStat = existingHistory.stats[existingHistory.stats.length - 1];
        if (!lastStat || lastStat.lastUpdated !== newStat.lastUpdated) {
          existingHistory.stats.push(newStat);
        }
      } else {
        // Cria novo histórico para o canal
        data.history.push({
          channelId: newStat.channelId,
          stats: [newStat]
        });
      }
    });

    data.channelStats = stats;
    data.lastGenerated = new Date().toISOString();
    this.saveData(data);
  }

  static getChannels(): YouTubeChannel[] {
    return this.loadData().channels;
  }

  static getChannelStats(): ChannelStats[] {
    return this.loadData().channelStats;
  }

  static getChannelHistory(channelId: string): ChannelHistory | undefined {
    const data = this.loadData();
    return data.history.find(h => h.channelId === channelId);
  }

  static exportData(): string {
    const data = this.loadData();
    return JSON.stringify(data, null, 2);
  }

  static importData(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData) as AppData;
      this.saveData(data);
    } catch (error) {
      throw new Error('Dados JSON inválidos');
    }
  }
}
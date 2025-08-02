# GorgoTube - Dashboard de Canais do YouTube

Uma aplicação React/TypeScript para monitorar e rankear canais do YouTube com base em suas visualizações mensais, comparando com o mês anterior e distinguindo entre views de Shorts e vídeos normais.

## 🚀 Funcionalidades

- **Dashboard Interativo**: Visualize estatísticas de canais em gráficos e rankings
- **Comparação Mensal**: Compare views do mês atual com o anterior
- **Distinção de Conteúdo**: Separa views de Shorts e vídeos normais
- **Gerenciamento de Canais**: Adicione e remova canais facilmente
- **Persistência Local**: Dados salvos no localStorage do navegador
- **Design Moderno**: Interface minimalista e intuitiva

## 🛠️ Tecnologias Utilizadas

- **React 19** com TypeScript
- **Material-UI (MUI)** para componentes de interface
- **MUI X Charts** para gráficos interativos
- **Axios** para requisições HTTP
- **date-fns** para manipulação de datas
- **YouTube Data API v3** para dados dos canais

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- Yarn
- Chave da API do YouTube Data API v3

## 🔧 Configuração

### 1. Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd gorgotube

# Instale as dependências
yarn install
```

### 2. Configurar Variáveis de Ambiente

1. Copie o arquivo de exemplo:
```bash
cp .env.example .env
```

2. Obtenha sua chave da API do YouTube:
   - Acesse o [Google Cloud Console](https://console.cloud.google.com/)
   - Crie um novo projeto ou selecione um existente
   - Ative a **YouTube Data API v3**
   - Crie credenciais (API Key)
   - Configure as restrições da API key (opcional, mas recomendado)

3. Edite o arquivo `.env` e substitua `your_youtube_api_key_here` pela sua chave:
```bash
REACT_APP_YOUTUBE_API_KEY=sua_chave_da_api_aqui
```

### 3. Executar a Aplicação

```bash
# Inicie o servidor de desenvolvimento
yarn start
```

A aplicação estará disponível em `http://localhost:3000`

## 📱 Como Usar

### 1. Configurar API Key
- Configure sua chave da API do YouTube no arquivo `.env` (veja seção de instalação)
- A aplicação carregará automaticamente a chave das variáveis de ambiente
- Como alternativa, você pode configurar a chave diretamente na interface (aba "Gerenciar Canais")

### 2. Adicionar Canais
- Vá para a aba "Gerenciar Canais"
- Use a busca para encontrar canais do YouTube
- Clique em "Adicionar" para incluir o canal na sua lista

### 3. Gerar Estatísticas
- Clique no botão "Gerar Estatísticas" no topo da página
- Aguarde o processamento (pode levar alguns minutos dependendo do número de canais)
- As estatísticas serão exibidas no Dashboard

### 4. Visualizar Dashboard
- **Cards de Resumo**: Totais de views, distribuição entre Shorts e vídeos normais
- **Gráfico de Barras**: Top 10 canais com breakdown de views
- **Gráfico de Pizza**: Distribuição geral entre Shorts e vídeos normais
- **Ranking Detalhado**: Lista completa com crescimento percentual

## 📊 Métricas Disponíveis

- **Views do Mês Atual**: Total de visualizações dos vídeos publicados no mês atual
- **Views do Mês Anterior**: Total de visualizações dos vídeos publicados no mês anterior
- **Views de Shorts**: Visualizações de vídeos com duração ≤ 60 segundos
- **Views de Vídeos Normais**: Visualizações de vídeos com duração > 60 segundos
- **Crescimento**: Diferença percentual entre mês atual e anterior

## 💾 Armazenamento de Dados

Os dados são armazenados localmente no navegador usando `localStorage`:
- **Canais adicionados**: Lista de canais monitorados
- **Estatísticas**: Dados mais recentes de cada canal
- **Histórico**: Histórico de estatísticas para análise temporal

## 🔒 Limitações da API

- **Quota diária**: 10.000 unidades por dia (gratuito)
- **Rate limiting**: Máximo de 100 requisições por 100 segundos
- **Dados históricos**: A API não fornece dados históricos detalhados

## 🚀 Scripts Disponíveis

```bash
# Desenvolvimento
yarn start

# Build para produção
yarn build

# Testes
yarn test

# Ejetar configuração (irreversível)
yarn eject
```

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## ⚠️ Aviso Legal

Este projeto é apenas para fins educacionais e de demonstração. Certifique-se de seguir os termos de serviço do YouTube e as políticas da API ao usar esta aplicação.

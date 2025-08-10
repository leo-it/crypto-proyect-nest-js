import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { 
  DashboardSummaryDto,
  PortfolioPerformanceDto,
  TransactionAnalysisDto,
  ExpenseCategoriesDto,
  WalletComparisonDto,
  CryptoTrendsDto,
  RevenueAnalysisDto,
  RiskMetricsDto,
  ExportReportDto
} from './dto/analytics-response.dto';
import {
  PortfolioPerformanceQueryDto,
  TransactionAnalysisQueryDto,
  ExpenseCategoriesQueryDto,
  WalletComparisonQueryDto,
  CryptoTrendsQueryDto,
  RevenueAnalysisQueryDto,
  ExportReportQueryDto
} from './dto/analytics-query.dto';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard-summary')
  @ApiOperation({ summary: 'Obtener resumen del dashboard' })
  @ApiResponse({ status: 200, description: 'Resumen del dashboard obtenido exitosamente' })
  async getDashboardSummary(@Request() req) {
    const userId = req.user.id;
    return this.analyticsService.getDashboardSummary(userId);
  }

  @Get('portfolio-performance')
  @ApiOperation({ summary: 'Rendimiento del portafolio' })
  @ApiQuery({ name: 'period', enum: ['7d', '30d', '90d', '1y'], required: false })
  @ApiQuery({ name: 'walletId', required: false })
  @ApiResponse({ status: 200, description: 'Rendimiento del portafolio obtenido exitosamente' })
  async getPortfolioPerformance(
    @Request() req,
    @Query('period') period: string = '30d',
    @Query('walletId') walletId?: string,
  ) {
    const userId = req.user.id;
    const walletIdNumber = walletId ? parseInt(walletId, 10) : undefined;
    return this.analyticsService.getPortfolioPerformance(userId, period, walletIdNumber);
  }

  @Get('transactions-analysis')
  @ApiOperation({ summary: 'Análisis de transacciones' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'type', enum: ['income', 'expense', 'transfer'], required: false })
  @ApiResponse({ status: 200, description: 'Análisis de transacciones obtenido exitosamente' })
  async getTransactionsAnalysis(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('category') category?: string,
    @Query('type') type?: string,
  ) {
    const userId = req.user.id;
    return this.analyticsService.getTransactionsAnalysis(userId, { startDate, endDate, category, type });
  }

  @Get('expense-categories')
  @ApiOperation({ summary: 'Análisis por categorías de gastos' })
  @ApiQuery({ name: 'period', enum: ['1m', '3m', '6m', '1y'], required: false })
  @ApiResponse({ status: 200, description: 'Análisis por categorías obtenido exitosamente' })
  async getExpenseCategories(
    @Request() req,
    @Query('period') period: string = '3m',
  ) {
    const userId = req.user.id;
    return this.analyticsService.getExpenseCategories(userId, period);
  }

  @Get('wallet-comparison')
  @ApiOperation({ summary: 'Comparación entre wallets' })
  @ApiQuery({ name: 'walletIds', required: false })
  @ApiResponse({ status: 200, description: 'Comparación entre wallets obtenida exitosamente' })
  async getWalletComparison(
    @Request() req,
    @Query('walletIds') walletIds?: string,
  ) {
    const userId = req.user.id;
    const walletIdsArray = walletIds ? walletIds.split(',').map(id => parseInt(id, 10)) : undefined;
    return this.analyticsService.getWalletComparison(userId, walletIdsArray);
  }

  @Get('crypto-trends')
  @ApiOperation({ summary: 'Tendencias de criptomonedas' })
  @ApiQuery({ name: 'symbols', required: false })
  @ApiQuery({ name: 'period', enum: ['1d', '7d', '30d'], required: false })
  @ApiResponse({ status: 200, description: 'Tendencias de criptomonedas obtenidas exitosamente' })
  async getCryptoTrends(
    @Query('symbols') symbols?: string,
    @Query('period') period: string = '7d',
  ) {
    const symbolsArray = symbols ? symbols.split(',') : ['BTC', 'ETH', 'USDT', 'WLD'];
    return this.analyticsService.getCryptoTrends(symbolsArray, period);
  }

  @Get('revenue-analysis')
  @ApiOperation({ summary: 'Análisis de ingresos' })
  @ApiQuery({ name: 'period', enum: ['1m', '3m', '6m', '1y'], required: false })
  @ApiResponse({ status: 200, description: 'Análisis de ingresos obtenido exitosamente' })
  async getRevenueAnalysis(
    @Request() req,
    @Query('period') period: string = '3m',
  ) {
    const userId = req.user.id;
    return this.analyticsService.getRevenueAnalysis(userId, period);
  }

  @Get('risk-metrics')
  @ApiOperation({ summary: 'Métricas de riesgo del portafolio' })
  @ApiResponse({ status: 200, description: 'Métricas de riesgo obtenidas exitosamente' })
  async getRiskMetrics(@Request() req) {
    const userId = req.user.id;
    return this.analyticsService.getRiskMetrics(userId);
  }

  @Get('export-report')
  @ApiOperation({ summary: 'Exportar reporte en diferentes formatos' })
  @ApiQuery({ name: 'format', enum: ['pdf', 'excel', 'csv'], required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiResponse({ status: 200, description: 'Reporte exportado exitosamente' })
  async exportReport(
    @Request() req,
    @Query('format') format: string = 'pdf',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const userId = req.user.id;
    return this.analyticsService.exportReport(userId, format, { startDate, endDate });
  }
} 
import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  Query,
  ParseIntPipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Wallets')
@Controller('wallets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva wallet' })
  @ApiResponse({
    status: 201,
    description: 'Wallet creada exitosamente',
  })
  async createWallet(
    @Body() createWalletDto: CreateWalletDto,
    @Request() req
  ) {
    return this.walletsService.createWallet(createWalletDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las wallets del usuario' })
  @ApiResponse({
    status: 200,
    description: 'Lista de wallets',
  })
  async findAllWallets(@Request() req) {
    return this.walletsService.findAllWallets(req.user.id);
  }

  @Get('portfolio')
  @ApiOperation({ summary: 'Obtener valor total del portfolio' })
  @ApiResponse({
    status: 200,
    description: 'Valor total del portfolio',
  })
  async getPortfolioValue(@Request() req) {
    return this.walletsService.getTotalPortfolioValue(req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de las wallets' })
  @ApiQuery({ name: 'days', required: false, description: 'Número de días para el análisis', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas de las wallets',
  })
  async getWalletStats(
    @Request() req,
    @Query('days', new ParseIntPipe({ optional: true })) days: number = 30
  ) {
    return this.walletsService.getWalletStats(req.user.id, days);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener wallet por ID' })
  @ApiParam({ name: 'id', description: 'ID de la wallet' })
  @ApiResponse({
    status: 200,
    description: 'Wallet encontrada',
  })
  @ApiResponse({
    status: 404,
    description: 'Wallet no encontrada',
  })
  async findWalletById(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    return this.walletsService.findWalletById(id, req.user.id);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Obtener balance de una wallet específica' })
  @ApiParam({ name: 'id', description: 'ID de la wallet' })
  @ApiResponse({
    status: 200,
    description: 'Balance de la wallet',
  })
  async getWalletBalance(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    return this.walletsService.getWalletBalance(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar wallet' })
  @ApiParam({ name: 'id', description: 'ID de la wallet' })
  @ApiResponse({
    status: 200,
    description: 'Wallet actualizada exitosamente',
  })
  async updateWallet(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWalletDto: UpdateWalletDto,
    @Request() req
  ) {
    return this.walletsService.updateWallet(id, updateWalletDto, req.user.id);
  }

  @Put(':id/default')
  @ApiOperation({ summary: 'Establecer wallet como predeterminada' })
  @ApiParam({ name: 'id', description: 'ID de la wallet' })
  @ApiResponse({
    status: 200,
    description: 'Wallet establecida como predeterminada',
  })
  async setDefaultWallet(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    return this.walletsService.setDefaultWallet(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar wallet' })
  @ApiParam({ name: 'id', description: 'ID de la wallet' })
  @ApiResponse({
    status: 200,
    description: 'Wallet eliminada exitosamente',
  })
  async deleteWallet(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    return this.walletsService.deleteWallet(id, req.user.id);
  }
} 
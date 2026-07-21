import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { GetUser } from '@/auth/decorators/get-user.decorator';
import { ConnectGoogleDto } from './dtos/connect-google-dto';

@Controller('calendar')
@UseGuards(JwtAuthGuard)
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) { }

  @Post('connect')
  async connectGoogle(
    @GetUser('id') userId: string,
    @Body() dto: ConnectGoogleDto,
  ) {
    return this.calendarService.connectGoogle(userId, dto);
  }

  @Post('disconnect')
  async disconnectGoogle(@GetUser('id') userId: string) {
    return this.calendarService.disconnectGoogle(userId);
  }

  @Get('agenda')
  async getAgenda(
    @GetUser('id') userId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.calendarService.getAgenda(userId, startDate, endDate);
  }
}

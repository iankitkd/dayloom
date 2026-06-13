import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';
import { AskQuestionDto } from './dtos/ask-question.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { GetUser } from '@/auth/decorators/get-user.decorator';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NotesController {
  constructor(private readonly notesService: NotesService) { }

  @Get()
  async findAll(@GetUser('id') userId: string, @Query('search') search?: string) {
    return this.notesService.findAll(userId, search);
  }

  @Post()
  async create(@GetUser('id') userId: string, @Body() dto: CreateNoteDto) {
    return this.notesService.create(userId, dto);
  }

  @Get(':id')
  async findOne(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.notesService.findOne(id, userId);
  }

  @Put(':id')
  async update(
    @GetUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notesService.update(id, userId, dto);
  }

  @Delete(':id')
  async remove(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.notesService.remove(id, userId);
  }

  @Get('search/semantic')
  async searchSemantic(
    @GetUser('id') userId: string,
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    return this.notesService.searchSemantic(userId, query, limit ? Number(limit) : undefined);
  }

  @Post('ask')
  async askSecondBrain(@GetUser('id') userId: string, @Body() dto: AskQuestionDto) {
    return this.notesService.askSecondBrain(userId, dto.query);
  }
}

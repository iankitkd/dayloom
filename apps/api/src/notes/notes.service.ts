import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { AiService } from '@/ai/ai.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';

@Injectable()
export class NotesService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) { }

  // Serializes block-based JSON content into raw plain text.
  private getPlainText(content: any): string {
    if (!content) return '';
    if (typeof content === 'string') {
      try {
        const parsed = JSON.parse(content);
        return this.getPlainText(parsed);
      } catch {
        return content;
      }
    }
    if (Array.isArray(content)) {
      return content
        .map((block: any) => {
          if (!block || typeof block !== 'object') return '';
          return block.content || '';
        })
        .filter(Boolean)
        .join('\n');
    }
    if (typeof content === 'object') {
      return content.content || '';
    }
    return String(content);
  }

  // Retrieves notes for a user, optionally matching title keywords.
  async findAll(userId: string, search?: string) {
    return this.prisma.note.findMany({
      where: {
        userId,
        ...(search
          ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { summary: { contains: search, mode: 'insensitive' } },
            ],
          }
          : {}),
      },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        content: true,
        summary: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // Retrieves a single note by ID, verifying ownership.
  async findOne(id: string, userId: string) {
    const note = await this.prisma.note.findFirst({
      where: { id, userId },
    });

    if (!note) {
      throw new NotFoundException(`Note with ID ${id} not found.`);
    }

    return note;
  }

  // Creates a note, triggers embedding and summary generation in parallel.
  async create(userId: string, dto: CreateNoteDto) {
    // Create note record first without vector/summary
    const note = await this.prisma.note.create({
      data: {
        userId,
        title: dto.title,
        content: dto.content,
      },
    });

    // Run AI summary and embedding generation asynchronously to not block response
    this.generateAiFields(note.id, dto.content).catch((err) => {
      console.error(`Background AI generation failed for note ${note.id}:`, err);
    });

    return note;
  }

  // Updates note. Regenerates AI fields if content changed.
  async update(id: string, userId: string, dto: UpdateNoteDto) {
    const existing = await this.findOne(id, userId);

    if (!existing) {
      throw new NotFoundException(`Note with ID ${id} not found.`);
    }

    const updated = await this.prisma.note.update({
      where: { id },
      data: {
        ...(dto.title ? { title: dto.title } : {}),
        ...(dto.content ? { content: dto.content } : {}),
      },
    });

    // If content has changed, regenerate summary and embeddings in the background
    if (dto.content && JSON.stringify(dto.content) !== JSON.stringify(existing.content)) {
      this.generateAiFields(id, dto.content).catch((err) => {
        console.error(`Background AI regeneration failed for note ${id}:`, err);
      });
    }

    return updated;
  }

  // Deletes a note.
  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.note.delete({
      where: { id },
    });
  }

  // Generates AI summary and embedding vector for a note, and updates database.
  private async generateAiFields(noteId: string, content: any) {
    try {
      const plainText = this.getPlainText(content);
      const [summary, embedding] = await Promise.all([
        this.aiService.generateSummary(plainText),
        this.aiService.generateEmbedding(plainText),
      ]);

      const embeddingStr = `[${embedding.join(',')}]`;

      // Update summary normally, and update the embedding column using raw query (pgvector format)
      await this.prisma.note.update({
        where: { id: noteId },
        data: { summary },
      });

      await this.prisma.$executeRawUnsafe(
        `UPDATE notes SET embedding = $1::vector WHERE id = $2`,
        embeddingStr,
        noteId,
      );
    } catch (error) {
      console.error(`Failed to generate AI data for note ID ${noteId}:`, error);
    }
  }

  // Semantic search using pgvector cosine similarity.
  async searchSemantic(userId: string, query: string, limit = 5) {
    try {
      // 1. Generate query vector embedding
      const queryEmbedding = await this.aiService.generateEmbedding(query);
      const queryEmbeddingStr = `[${queryEmbedding.join(',')}]`;

      // 2. Perform raw pgvector query matching against user's notes
      const matchedNotes = await this.prisma.$queryRawUnsafe<any[]>(
        `SELECT id, title, content, summary, "createdAt", "updatedAt",
                1 - (embedding <=> $1::vector) AS similarity
         FROM notes
         WHERE "userId" = $2 AND embedding IS NOT NULL
         ORDER BY embedding <=> $1::vector
         LIMIT $3`,
        queryEmbeddingStr,
        userId,
        limit,
      );

      // Map raw SQL snake_case/types if necessary and return
      return matchedNotes.map((note) => ({
        id: note.id,
        title: note.title,
        content: note.content,
        summary: note.summary,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        similarity: Number(note.similarity || 0),
      }));
    } catch (error) {
      console.error('Semantic search query failed:', error);
      throw new InternalServerErrorException('Semantic search failed.');
    }
  }

  // Contextual RAG Question & Answer.
  async askSecondBrain(userId: string, query: string) {
    // 1. Fetch relevant notes
    const contextNotes = await this.searchSemantic(userId, query, 4);

    // 2. Ask Gemini to answer based on these notes
    const answer = await this.aiService.answerWithContext(
      query,
      contextNotes.map((n) => ({
        title: n.title,
        content: this.getPlainText(n.content),
        createdAt: new Date(n.createdAt),
      })),
    );

    return {
      answer,
      sources: contextNotes.map((n) => ({
        id: n.id,
        title: n.title,
        similarity: n.similarity,
      })),
    };
  }
}

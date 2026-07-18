import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateTagDto } from './dtos/create-tag.dto';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.tag.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const tag = await this.prisma.tag.findFirst({
      where: { id, userId },
    });
    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found.`);
    }
    return tag;
  }

  async create(userId: string, dto: CreateTagDto) {
    const exists = await this.prisma.tag.findFirst({
      where: { userId, name: { equals: dto.name, mode: 'insensitive' } },
    });
    if (exists) {
      throw new BadRequestException(`Tag with name "${dto.name}" already exists.`);
    }

    return this.prisma.tag.create({
      data: {
        userId,
        name: dto.name,
        color: dto.color,
      },
    });
  }

  async update(id: string, userId: string, dto: CreateTagDto) {
    await this.findOne(id, userId);

    const exists = await this.prisma.tag.findFirst({
      where: {
        userId,
        name: { equals: dto.name, mode: 'insensitive' },
        id: { not: id },
      },
    });
    if (exists) {
      throw new BadRequestException(`Another tag with name "${dto.name}" already exists.`);
    }

    return this.prisma.tag.update({
      where: { id },
      data: {
        name: dto.name,
        color: dto.color,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.tag.delete({
      where: { id },
    });
  }
}

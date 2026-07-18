import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateCategoryDto } from './dtos/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.category.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found.`);
    }
    return category;
  }

  async create(userId: string, dto: CreateCategoryDto) {
    const exists = await this.prisma.category.findFirst({
      where: { userId, name: { equals: dto.name, mode: 'insensitive' } },
    });
    if (exists) {
      throw new BadRequestException(`Category with name "${dto.name}" already exists.`);
    }

    return this.prisma.category.create({
      data: {
        userId,
        name: dto.name,
        color: dto.color,
      },
    });
  }

  async update(id: string, userId: string, dto: CreateCategoryDto) {
    await this.findOne(id, userId);

    const exists = await this.prisma.category.findFirst({
      where: {
        userId,
        name: { equals: dto.name, mode: 'insensitive' },
        id: { not: id },
      },
    });
    if (exists) {
      throw new BadRequestException(`Another category with name "${dto.name}" already exists.`);
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        color: dto.color,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.category.delete({
      where: { id },
    });
  }
}

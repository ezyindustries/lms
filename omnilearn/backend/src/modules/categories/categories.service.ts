import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryFilterDto } from './dto/category-filter.dto';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Category)
    private categoryTreeRepository: TreeRepository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // Check if slug already exists
    const existingCategory = await this.categoryRepository.findOne({
      where: { slug: createCategoryDto.slug },
    });

    if (existingCategory) {
      throw new BadRequestException('Category with this slug already exists');
    }

    // If parent ID is provided, verify it exists
    if (createCategoryDto.parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: createCategoryDto.parentId },
      });
      
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  async findAll(
    filterDto: CategoryFilterDto,
  ): Promise<PaginatedResult<Category>> {
    const {
      page,
      limit,
      skip,
      search,
      isActive,
      isFeatured,
      parentId,
      includeCourseCount,
      includeChildren,
      sortBy = 'sortOrder',
      sortOrder = 'ASC',
    } = filterDto;

    const queryBuilder = this.categoryRepository
      .createQueryBuilder('category');

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        '(category.name ILIKE :search OR category.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('category.isActive = :isActive', { isActive });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('category.isFeatured = :isFeatured', { isFeatured });
    }

    if (parentId !== undefined) {
      if (parentId === null) {
        queryBuilder.andWhere('category.parentId IS NULL');
      } else {
        queryBuilder.andWhere('category.parentId = :parentId', { parentId });
      }
    }

    // Include course count if requested
    if (includeCourseCount) {
      queryBuilder.leftJoinAndSelect('category.courses', 'course');
      queryBuilder.addSelect('COUNT(DISTINCT course.id)', 'courseCount');
      queryBuilder.groupBy('category.id');
    }

    // Include children if requested
    if (includeChildren) {
      queryBuilder.leftJoinAndSelect('category.children', 'children');
    }

    // Apply sorting
    const sortColumn = this.getSortColumn(sortBy);
    queryBuilder.orderBy(sortColumn, sortOrder);

    // Get paginated results
    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Update course count in each category
    if (includeCourseCount) {
      for (const category of data) {
        const count = await this.categoryRepository
          .createQueryBuilder('category')
          .leftJoin('category.courses', 'course')
          .where('category.id = :id', { id: category.id })
          .andWhere('course.status = :status', { status: 'published' })
          .getCount();
        
        category.courseCount = count;
      }
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // Get course count
    const courseCount = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.courses', 'course')
      .where('category.id = :id', { id })
      .andWhere('course.status = :status', { status: 'published' })
      .getCount();
    
    category.courseCount = courseCount;

    return category;
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { slug },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }

    // Get course count
    const courseCount = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.courses', 'course')
      .where('category.id = :id', { id: category.id })
      .andWhere('course.status = :status', { status: 'published' })
      .getCount();
    
    category.courseCount = courseCount;

    return category;
  }

  async findTree(): Promise<Category[]> {
    const trees = await this.categoryTreeRepository.findTrees();
    
    // Add course count to each node
    const addCourseCount = async (categories: Category[]) => {
      for (const category of categories) {
        const count = await this.categoryRepository
          .createQueryBuilder('category')
          .leftJoin('category.courses', 'course')
          .where('category.id = :id', { id: category.id })
          .andWhere('course.status = :status', { status: 'published' })
          .getCount();
        
        category.courseCount = count;
        
        if (category.children && category.children.length > 0) {
          await addCourseCount(category.children);
        }
      }
    };
    
    await addCourseCount(trees);
    return trees;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(id);

    // Check if slug is being updated and if it already exists
    if (
      updateCategoryDto.slug &&
      updateCategoryDto.slug !== category.slug
    ) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { slug: updateCategoryDto.slug },
      });

      if (existingCategory) {
        throw new BadRequestException('Category with this slug already exists');
      }
    }

    // If parent ID is being updated, verify it exists and prevent circular reference
    if (updateCategoryDto.parentId !== undefined) {
      if (updateCategoryDto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }

      if (updateCategoryDto.parentId) {
        const parent = await this.categoryRepository.findOne({
          where: { id: updateCategoryDto.parentId },
        });
        
        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }

        // Check for circular reference
        const ancestors = await this.categoryTreeRepository.findAncestors(category);
        if (ancestors.some(ancestor => ancestor.id === updateCategoryDto.parentId)) {
          throw new BadRequestException('This would create a circular reference');
        }
      }
    }

    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);

    // Check if category has courses
    const courseCount = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.courses', 'course')
      .where('category.id = :id', { id })
      .getCount();

    if (courseCount > 0) {
      throw new BadRequestException(
        'Cannot delete category with associated courses',
      );
    }

    // Check if category has children
    if (category.children && category.children.length > 0) {
      throw new BadRequestException(
        'Cannot delete category with subcategories',
      );
    }

    await this.categoryRepository.remove(category);
  }

  async updateCourseCount(categoryId: string): Promise<void> {
    const count = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.courses', 'course')
      .where('category.id = :id', { id: categoryId })
      .andWhere('course.status = :status', { status: 'published' })
      .getCount();

    await this.categoryRepository.update(categoryId, { courseCount: count });
  }

  private getSortColumn(sortBy: string): string {
    const sortMap: Record<string, string> = {
      name: 'category.name',
      sortOrder: 'category.sortOrder',
      courseCount: 'category.courseCount',
      createdAt: 'category.createdAt',
    };
    return sortMap[sortBy] || 'category.sortOrder';
  }
}
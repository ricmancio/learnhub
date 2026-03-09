import { Injectable, NotFoundException } from '@nestjs/common';
import { CoursesRepository } from './courses.repository';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseDocument } from './schemas/course.schema';

@Injectable()
export class CoursesService {
  constructor(private readonly coursesRepository: CoursesRepository) {}

  async create(dto: CreateCourseDto): Promise<CourseDocument> {
    return this.coursesRepository.create(dto);
  }

  async findAll(search?: string): Promise<CourseDocument[]> {
    if (search) {
      return this.coursesRepository.search(search);
    }
    return this.coursesRepository.findAll({ status: 'published' });
  }

  async findById(id: string): Promise<CourseDocument> {
    const course = await this.coursesRepository.findById(id);
    if (!course) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }
    return course;
  }

  async update(id: string, dto: UpdateCourseDto): Promise<CourseDocument> {
    const course = await this.coursesRepository.update(id, dto);
    if (!course) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }
    return course;
  }

  async delete(id: string): Promise<void> {
    const course = await this.coursesRepository.delete(id);
    if (!course) {
      throw new NotFoundException(`Course with id ${id} not found`);
    }
  }

  async enroll(id: string): Promise<void> {
    await this.findById(id);
    await this.coursesRepository.incrementEnrollment(id);
  }
}

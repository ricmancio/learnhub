import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesRepository {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async create(dto: CreateCourseDto): Promise<CourseDocument> {
    return this.courseModel.create(dto);
  }

  async findAll(filter: Record<string, any> = {}): Promise<CourseDocument[]> {
    return this.courseModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<CourseDocument | null> {
    return this.courseModel.findById(id).exec();
  }

  async update(id: string, dto: UpdateCourseDto): Promise<CourseDocument | null> {
    return this.courseModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .exec();
  }

  async delete(id: string): Promise<CourseDocument | null> {
    return this.courseModel.findByIdAndDelete(id).exec();
  }

  async incrementEnrollment(id: string): Promise<void> {
    await this.courseModel.findByIdAndUpdate(id, { $inc: { enrollmentCount: 1 } });
  }

  async search(query: string): Promise<CourseDocument[]> {
    return this.courseModel
      .find({
        status: 'published',
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } },
          { tags: { $in: [new RegExp(query, 'i')] } },
        ],
      })
      .sort({ enrollmentCount: -1 })
      .exec();
  }
}

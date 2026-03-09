import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Progress, ProgressDocument } from './schemas/progress.schema';

@Injectable()
export class ProgressRepository {
  constructor(
    @InjectModel(Progress.name) private progressModel: Model<ProgressDocument>,
  ) {}

  async findOrCreate(userId: string, courseId: string): Promise<ProgressDocument> {
    let progress = await this.progressModel.findOne({
      userId: new Types.ObjectId(userId),
      courseId: new Types.ObjectId(courseId),
    });

    if (!progress) {
      progress = await this.progressModel.create({
        userId: new Types.ObjectId(userId),
        courseId: new Types.ObjectId(courseId),
      });
    }

    return progress;
  }

  async addCompletedLesson(
    userId: string,
    courseId: string,
    lessonIndex: number,
    totalLessons: number,
  ): Promise<ProgressDocument> {
    const progress = await this.findOrCreate(userId, courseId);

    if (!progress.completedLessons.includes(lessonIndex)) {
      progress.completedLessons.push(lessonIndex);
      progress.percentComplete = Math.round(
        (progress.completedLessons.length / totalLessons) * 100,
      );
      await progress.save();
    }

    return progress;
  }

  async findByUser(userId: string): Promise<ProgressDocument[]> {
    return this.progressModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('courseId')
      .exec();
  }
}

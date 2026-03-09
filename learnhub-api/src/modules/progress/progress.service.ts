import { Injectable } from '@nestjs/common';
import { ProgressRepository } from './progress.repository';
import { CoursesService } from '../courses/courses.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly progressRepository: ProgressRepository,
    private readonly coursesService: CoursesService,
  ) {}

  async getProgress(userId: string, courseId: string) {
    return this.progressRepository.findOrCreate(userId, courseId);
  }

  async completeLesson(userId: string, courseId: string, lessonIndex: number) {
    const course = await this.coursesService.findById(courseId);
    return this.progressRepository.addCompletedLesson(
      userId,
      courseId,
      lessonIndex,
      course.lessons.length,
    );
  }

  async getUserProgress(userId: string) {
    return this.progressRepository.findByUser(userId);
  }
}

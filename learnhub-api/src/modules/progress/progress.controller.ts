import { Controller, Get, Put, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get()
  getUserProgress(@Request() req: any) {
    return this.progressService.getUserProgress(req.user._id.toString());
  }

  @Get(':courseId')
  getCourseProgress(@Request() req: any, @Param('courseId') courseId: string) {
    return this.progressService.getProgress(req.user._id.toString(), courseId);
  }

  @Put(':courseId')
  completeLesson(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.progressService.completeLesson(
      req.user._id.toString(),
      courseId,
      dto.lessonIndex,
    );
  }
}

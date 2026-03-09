import { IsNumber } from 'class-validator';

export class UpdateProgressDto {
  @IsNumber()
  lessonIndex: number;
}

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesRepository } from './courses.repository';

describe('CoursesService', () => {
  let service: CoursesService;
  let repository: jest.Mocked<CoursesRepository>;

  const mockCourse = {
    _id: 'course-1',
    title: 'Vue.js 3 Masterclass',
    description: 'Learn Vue.js 3',
    category: 'Frontend',
    tags: ['vue'],
    status: 'published',
    lessons: [
      { title: 'Intro', description: 'Getting started', order: 0, durationMinutes: 30 },
    ],
    enrollmentCount: 10,
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      incrementEnrollment: jest.fn(),
      search: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        { provide: CoursesRepository, useValue: mockRepository },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
    repository = module.get(CoursesRepository);
  });

  describe('findAll', () => {
    it('should return published courses', async () => {
      repository.findAll.mockResolvedValue([mockCourse] as any);

      const result = await service.findAll();

      expect(result).toEqual([mockCourse]);
      expect(repository.findAll).toHaveBeenCalledWith({ status: 'published' });
    });

    it('should search courses when query is provided', async () => {
      repository.search.mockResolvedValue([mockCourse] as any);

      const result = await service.findAll('Vue');

      expect(result).toEqual([mockCourse]);
      expect(repository.search).toHaveBeenCalledWith('Vue');
    });
  });

  describe('findById', () => {
    it('should return a course by id', async () => {
      repository.findById.mockResolvedValue(mockCourse as any);

      const result = await service.findById('course-1');

      expect(result).toEqual(mockCourse);
      expect(repository.findById).toHaveBeenCalledWith('course-1');
    });

    it('should throw NotFoundException when course does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findById('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new course', async () => {
      const dto = {
        title: 'New Course',
        description: 'A new course',
        category: 'Backend',
      };
      repository.create.mockResolvedValue({ ...dto, _id: 'new-id' } as any);

      const result = await service.create(dto);

      expect(result).toHaveProperty('_id', 'new-id');
      expect(repository.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update an existing course', async () => {
      const updated = { ...mockCourse, title: 'Updated Title' };
      repository.update.mockResolvedValue(updated as any);

      const result = await service.update('course-1', { title: 'Updated Title' });

      expect(result.title).toBe('Updated Title');
    });

    it('should throw NotFoundException when updating non-existent course', async () => {
      repository.update.mockResolvedValue(null);

      await expect(
        service.update('nonexistent', { title: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('should delete an existing course', async () => {
      repository.delete.mockResolvedValue(mockCourse as any);

      await expect(service.delete('course-1')).resolves.not.toThrow();
      expect(repository.delete).toHaveBeenCalledWith('course-1');
    });

    it('should throw NotFoundException when deleting non-existent course', async () => {
      repository.delete.mockResolvedValue(null);

      await expect(service.delete('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('enroll', () => {
    it('should increment enrollment count', async () => {
      repository.findById.mockResolvedValue(mockCourse as any);
      repository.incrementEnrollment.mockResolvedValue(undefined);

      await service.enroll('course-1');

      expect(repository.incrementEnrollment).toHaveBeenCalledWith('course-1');
    });

    it('should throw NotFoundException if course does not exist', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.enroll('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});

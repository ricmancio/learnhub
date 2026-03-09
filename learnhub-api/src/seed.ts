import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const courseModel = app.get<Model<any>>(getModelToken('Course'));
  const userModel = app.get<Model<any>>(getModelToken('User'));

  await courseModel.deleteMany({});
  await userModel.deleteMany({});

  await userModel.create({
    email: 'admin@learnhub.com',
    password: await bcrypt.hash('admin123', 10),
    name: 'Admin',
    role: 'admin',
  });

  await userModel.create({
    email: 'student@learnhub.com',
    password: await bcrypt.hash('student123', 10),
    name: 'Riccardo',
    role: 'student',
  });

  await courseModel.create([
    {
      title: 'Vue.js 3 Masterclass',
      description: 'Learn Vue.js 3 from scratch with Composition API, Pinia, and real-world projects.',
      category: 'Frontend',
      tags: ['vue', 'javascript', 'frontend'],
      status: 'published',
      imageUrl: 'https://placehold.co/600x400/42b883/white?text=Vue.js+3',
      lessons: [
        { title: 'Introduction to Vue 3', description: 'What is Vue and why use it', order: 0, durationMinutes: 30 },
        { title: 'Reactivity with ref and reactive', description: 'Understanding Vue reactivity system', order: 1, durationMinutes: 45 },
        { title: 'Components & Props', description: 'Building reusable components', order: 2, durationMinutes: 40 },
        { title: 'Composition API Deep Dive', description: 'Composables, lifecycle hooks, watchers', order: 3, durationMinutes: 60 },
        { title: 'State Management with Pinia', description: 'Global state the modern way', order: 4, durationMinutes: 50 },
      ],
    },
    {
      title: 'NestJS Backend Development',
      description: 'Build scalable server-side applications with NestJS, MongoDB, and TypeScript.',
      category: 'Backend',
      tags: ['nestjs', 'nodejs', 'typescript', 'mongodb'],
      status: 'published',
      imageUrl: 'https://placehold.co/600x400/e0234e/white?text=NestJS',
      lessons: [
        { title: 'NestJS Architecture', description: 'Modules, controllers, services', order: 0, durationMinutes: 35 },
        { title: 'REST API with CRUD', description: 'Building endpoints step by step', order: 1, durationMinutes: 50 },
        { title: 'MongoDB with Mongoose', description: 'Schemas, models, and queries', order: 2, durationMinutes: 45 },
        { title: 'Authentication with JWT', description: 'Guards, strategies, and decorators', order: 3, durationMinutes: 55 },
        { title: 'Testing NestJS Apps', description: 'Unit and integration testing', order: 4, durationMinutes: 40 },
      ],
    },
    {
      title: 'E2E Testing with Playwright',
      description: 'Master end-to-end testing with Playwright for modern web applications.',
      category: 'Testing',
      tags: ['playwright', 'testing', 'e2e', 'automation'],
      status: 'published',
      imageUrl: 'https://placehold.co/600x400/2EAD33/white?text=Playwright',
      lessons: [
        { title: 'Getting Started with Playwright', description: 'Setup and first test', order: 0, durationMinutes: 30 },
        { title: 'Selectors and Actions', description: 'Finding elements and interacting', order: 1, durationMinutes: 40 },
        { title: 'Page Object Model', description: 'Scalable test architecture', order: 2, durationMinutes: 45 },
        { title: 'API Testing & Mocking', description: 'Network interception and stubs', order: 3, durationMinutes: 50 },
      ],
    },
    {
      title: 'TypeScript for Professionals',
      description: 'Advanced TypeScript patterns used in production applications.',
      category: 'Language',
      tags: ['typescript', 'javascript', 'advanced'],
      status: 'published',
      imageUrl: 'https://placehold.co/600x400/3178c6/white?text=TypeScript',
      lessons: [
        { title: 'Advanced Types', description: 'Conditional, mapped, and template literal types', order: 0, durationMinutes: 45 },
        { title: 'Generics Mastery', description: 'Constraints, inference, and utility types', order: 1, durationMinutes: 50 },
        { title: 'Type-Safe Patterns', description: 'Discriminated unions, branded types', order: 2, durationMinutes: 40 },
        { title: 'TypeScript with Vue', description: 'Typing components, composables, stores', order: 3, durationMinutes: 55 },
      ],
    },
  ]);

  console.log('Database seeded successfully!');
  await app.close();
}

seed();

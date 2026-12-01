import { Resolver, Query, Args, ID } from '@nestjs/graphql'; 
import { NotFoundException, ParseIntPipe } from '@nestjs/common';
import { CoursesService } from './courses.service.js';
import { CourseModel } from './models/course.model.js';
@Resolver(() => CourseModel)
export class CoursesResolver {
  constructor(private readonly coursesService: CoursesService) {}
    @Query(() => [CourseModel], { name: 'courses', description: 'Lista los cursos disponibles' })
    async getCourses(): Promise<CourseModel[]> {
    const result = await this.coursesService.findAll({
        page: 1, limit: 50,
        sortBy: 'id',
        order: 'ASC'
    });
        return result.items;
    }
  @Query(() => CourseModel, { name: 'course', description: 'Obtiene un curso por su ID' })
  async getCourse(
    @Args('id', { type: () => ID }, ParseIntPipe) id: number,
  ): Promise<CourseModel> {
    const course = await this.coursesService.findOne(id);
    if (!course) {
      throw new NotFoundException(`Course ${id} not found`);
    }
    return course;
  }
}
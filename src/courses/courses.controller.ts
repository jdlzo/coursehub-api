import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CoursesService, CourseValidationPipe } from './courses.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { CoursesQueryDto } from './dto/courses-query.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { UpdateCourseUseCase } from './use-cases/update-course.use-case.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles-guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { AuthenticatedUser } from '../auth/types/jwt-payload.type.js';

@ApiTags('Courses')
@Controller('courses')
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly updateCourse: UpdateCourseUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista los cursos con paginación y filtros' })
  @ApiQuery({
    name: 'level',
    required: false,
    enum: ['beginner', 'intermediate', 'advanced'],
  })
  @ApiResponse({ status: 200, description: 'Lista paginada de cursos.' })
  @ApiResponse({ status: 400, description: 'Parámetros de consulta inválidos.' })
  findAll(@Query() query: CoursesQueryDto) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene un curso por ID' })
  @ApiResponse({ status: 200, description: 'Curso encontrado.' })
  @ApiResponse({ status: 404, description: 'Curso no encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Crea un curso para el usuario autenticado' })
  @ApiResponse({ status: 201, description: 'Curso creado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  create(
    @Body(new CourseValidationPipe()) createCourseDto: CreateCourseDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.coursesService.create(createCourseDto, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary: 'Actualiza un curso (solo su dueño o un administrador)',
  })
  @ApiResponse({ status: 200, description: 'Curso actualizado.' })
  @ApiResponse({ status: 403, description: 'El usuario no puede modificarlo.' })
  @ApiResponse({ status: 404, description: 'Curso no encontrado.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new CourseValidationPipe()) body: UpdateCourseDto,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.updateCourse.execute(id, body, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Elimina un curso (solo administradores)' })
  @ApiResponse({ status: 200, description: 'Curso eliminado.' })
  @ApiResponse({ status: 403, description: 'El usuario no es administrador.' })
  @ApiResponse({ status: 404, description: 'Curso no encontrado.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.remove(id);
  }
}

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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { StudentsDto, UpdateStudentDto } from './dto/students-dto.js';
import { StudentsService } from './students.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles-guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { UserRole } from '../users/user-role.enum.js';

@ApiTags('Students')
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista estudiantes o filtra por ID' })
  @ApiQuery({ name: 'id', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Lista de estudiantes.' })
  findAll(
    @Query('id', new ParseIntPipe({ optional: true })) ID?: number,
  ) {
    return this.studentsService.findAll(ID);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un estudiante por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID numérico del estudiante' })
  @ApiResponse({ status: 200, description: 'Estudiante encontrado.' })
  @ApiResponse({ status: 400, description: 'El ID proporcionado no es válido.' })
  @ApiResponse({ status: 404, description: 'Estudiante no encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Crea un estudiante' })
  @ApiResponse({ status: 201, description: 'Estudiante creado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 409, description: 'El correo ya existe.' })
  create(@Body() dto: StudentsDto) {
    return this.studentsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Actualiza un estudiante' })
  @ApiResponse({ status: 200, description: 'Estudiante actualizado.' })
  @ApiResponse({ status: 404, description: 'Estudiante no encontrado.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Elimina un estudiante (solo administradores)' })
  @ApiResponse({ status: 200, description: 'Estudiante eliminado.' })
  @ApiResponse({ status: 403, description: 'El usuario no es administrador.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.remove(id);
  }
}

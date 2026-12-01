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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateMatriculaDto,
  EnrollmentsQueryDto,
} from './dto/create-matricula.dto.js';
import { MatriculasService } from './matricula.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles-guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { UserRole } from '../users/user-role.enum.js';

@ApiTags('Enrollments')
@Controller('matriculas')
export class MatriculasController {
  constructor(private readonly matriculasService: MatriculasService) {}

  @Get()
  @ApiOperation({ summary: 'Lista matrículas con filtros y paginación' })
  @ApiResponse({ status: 200, description: 'Lista paginada de matrículas.' })
  findAll(@Query() query: EnrollmentsQueryDto) {
    return this.matriculasService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene una matrícula por ID' })
  @ApiResponse({ status: 200, description: 'Matrícula encontrada.' })
  @ApiResponse({ status: 404, description: 'Matrícula no encontrada.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.matriculasService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Matricula un estudiante en un curso' })
  @ApiResponse({ status: 201, description: 'Matrícula creada.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Estudiante o curso no encontrado.' })
  @ApiResponse({ status: 409, description: 'La matrícula ya existe.' })
  create(@Body() matriculadto: CreateMatriculaDto) {
    return this.matriculasService.create(matriculadto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Actualiza la matrícula de un estudiante' })
  @ApiResponse({ status: 200, description: 'Matrícula actualizada.' })
  @ApiResponse({ status: 404, description: 'Matrícula no encontrada.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateMatriculaDto,
  ) {
    return this.matriculasService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Elimina una matrícula (solo administradores)' })
  @ApiResponse({ status: 200, description: 'Matrícula eliminada.' })
  @ApiResponse({ status: 403, description: 'El usuario no es administrador.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.matriculasService.remove(id);
  }
}

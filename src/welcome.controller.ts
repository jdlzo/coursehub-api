import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { WelcomeService } from './welcome.service.js';

@ApiTags('Health')
@Controller('welcome')
export class WelcomeController {
  constructor(private readonly welcomeService: WelcomeService) {}

  @Get()
  @ApiOperation({ summary: 'Mensaje de bienvenida del servicio' })
  getWelcome(): { message: string } {
    return this.welcomeService.getMessage();
  }
}

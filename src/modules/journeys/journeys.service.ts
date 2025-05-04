import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJourneyDto } from './dto/create-journey.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { Repository } from 'typeorm';
import { JourneyRouteService } from '../journey-route/journey-route.service';

@Injectable()
export class JourneysService {
  constructor(
    @InjectRepository(Journeys)
    private journeyRepository: Repository<Journeys>,
    private readonly journeyRouteService: JourneyRouteService,
  ) {}

  /*   async create(createJourneyDto: CreateJourneyDto): Promise<Journeys> {
    // Verificar si ya existe un Journey con la misma clave primaria
    const existingJourney = await this.journeyRepository.findOne({
      where: {
        journeys_id: createJourneyDto.journeys_id,
        assignment_id: createJourneyDto.assignment_id,
        couriers_id: createJourneyDto.couriers_id,
      },
    });

    if (existingJourney) {
      throw new ConflictException(
        'Ya existe un Journey con esta combinación de IDs',
      );
    }

    // Crear la entidad Journeys (sin rutas manuales)
    const journey = this.journeyRepository.create(createJourneyDto);
    const savedJourney = await this.journeyRepository.save(journey);

    // Paso clave: Obtener rutas óptimas desde TensorFlow (simulado)
    const optimalRouteIds = await this.calculateOptimalRoutes(createJourneyDto);

    // Crear JourneyRoutes automáticamente con las rutas calculadas
    await this.journeyRouteService.createMultiple(
      savedJourney,
      optimalRouteIds,
    );

    return savedJourney;
  }*/

  async create(createJourneyDto: CreateJourneyDto): Promise<Journeys> {
    //Validar por temas de la clave parcial que se ingresa manualmente
    const existingJourney = await this.journeyRepository.findOne({
      where: {
        journeys_id: createJourneyDto.journeys_id,
        assignment_id: createJourneyDto.assignment_id,
        couriers_id: createJourneyDto.couriers_id,
      },
    });

    if (existingJourney) {
      throw new ConflictException('Ya existe un Journey con este ID');
    }

    //Crear Journey
    const journey = this.journeyRepository.create(createJourneyDto);
    const savedJourney = await this.journeyRepository.save(journey);

    //Retorna las id simuladas de las rutas mas optimas que son [1,2,3]
    const optimalRouteIds = await this.calculateOptimalRoutes(createJourneyDto);

    await this.journeyRouteService.createMultiple(
      savedJourney,
      optimalRouteIds,
    );

    return savedJourney;
  }

  async findAll(): Promise<Journeys[]> {
    return await this.journeyRepository.find();
  }

  async findOne(id: number): Promise<Journeys> {
    const journey = await this.journeyRepository.findOne({
      where: { journeys_id: id },
    });

    if (!journey) {
      throw new NotFoundException(`Journey with ID ${id} not found`);
    }
    return journey;
  }

  async update(id: number, dto: UpdateJourneyDto): Promise<Journeys> {
    await this.journeyRepository.update(id, dto);
    return this.findOne(id);
  }

  remove(id: number) {
    return `This action removes a #${id} journey`;
  }

  //Simulacion
  public async calculateOptimalRoutes(
    dto: CreateJourneyDto,
  ): Promise<number[]> {
    // Implementar logica real con TensorFlow.js
    return [1, 2, 3]; // Ejemplo: IDs de rutas calculadas
  }
}

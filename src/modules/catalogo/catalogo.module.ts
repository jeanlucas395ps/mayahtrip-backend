import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { googlePlacesConfig } from '../../config/google-places.config';
import { redisConfig } from '../../config/redis.config';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MidiaModule } from '../midia/midia.module';
import { CatalogoUseCase } from './application/catalogo.use-case';
import { CACHE_BUSCA_CATALOGO } from './domain/ports/cache-busca.port';
import { CATALOGO } from './domain/ports/catalogo.port';
import { GOOGLE_PLACES } from './domain/ports/google-places.port';
import { OSM_BUSCA } from './domain/ports/osm.port';
import { RedisBuscaCatalogo } from './infrastructure/cache/redis-busca-catalogo.adapter';
import { GooglePlacesHttpCliente } from './infrastructure/google/google-places.cliente';
import { PlaceUpsertConsumerService } from './infrastructure/kafka/place-upsert-consumer.service';
import { NominatimCliente } from './infrastructure/osm/nominatim.cliente';
import { CatalogoPgRepositorio } from './infrastructure/persistence/catalogo-pg.repositorio';
import { CatalogoController } from './interface/http/catalogo.controller';
import { LugaresSalvosController } from './interface/http/lugares-salvos.controller';

@Module({
  imports: [
    IdentidadeModule,
    MidiaModule,
    ConfigModule.forFeature(googlePlacesConfig),
    ConfigModule.forFeature(redisConfig),
  ],
  controllers: [CatalogoController, LugaresSalvosController],
  providers: [
    CatalogoUseCase,
    { provide: CATALOGO, useClass: CatalogoPgRepositorio },
    { provide: GOOGLE_PLACES, useClass: GooglePlacesHttpCliente },
    { provide: OSM_BUSCA, useClass: NominatimCliente },
    { provide: CACHE_BUSCA_CATALOGO, useClass: RedisBuscaCatalogo },
    PlaceUpsertConsumerService,
  ],
  exports: [GOOGLE_PLACES, CATALOGO, CatalogoUseCase],
})
export class CatalogoModule {}
